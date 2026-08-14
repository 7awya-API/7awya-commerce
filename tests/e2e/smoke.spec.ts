import { expect, test, type Page, type TestInfo } from '@playwright/test';

import { resetFixtures, seedFixtures, switchLocale } from './support/wp-env';

test.describe.configure({ mode: 'serial' });

const waitForHomepage = async (page: Page): Promise<void> => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('[data-gt-homepage]')).toBeVisible();

  const intro = page.locator('[data-gt-entry-intro]');
  if (await intro.isVisible()) {
    const skip = page.locator('[data-gt-entry-skip]');
    await skip.waitFor({ state: 'visible', timeout: 5000 }).catch(() => undefined);
    if (await skip.isVisible()) {
      await skip.click();
    }
    await expect(intro).toBeHidden({ timeout: 5000 });
  }
};

const expectNoDocumentOverflow = async (page: Page): Promise<void> => {
  const overflow = await page.evaluate(() => {
    const documentElement = document.documentElement;
    return Math.max(0, documentElement.scrollWidth - documentElement.clientWidth);
  });

  expect(overflow).toBeLessThanOrEqual(1);
};

const expectStateActionsInsideCards = async (page: Page): Promise<void> => {
  const violations = await page.locator('.gt-home-state').evaluateAll((states) =>
    states.flatMap((state, index) => {
      const action = state.querySelector<HTMLElement>('.gt-home-state__action');
      if (!action) {
        return [];
      }

      const stateBox = state.getBoundingClientRect();
      const actionBox = action.getBoundingClientRect();
      const tolerance = 1;
      const isInside =
        actionBox.left >= stateBox.left - tolerance &&
        actionBox.right <= stateBox.right + tolerance &&
        actionBox.top >= stateBox.top - tolerance &&
        actionBox.bottom <= stateBox.bottom + tolerance;

      return isInside
        ? []
        : [
            `state ${index}: action ${JSON.stringify({
              bottom: actionBox.bottom,
              left: actionBox.left,
              right: actionBox.right,
              top: actionBox.top,
            })} outside ${JSON.stringify({
              bottom: stateBox.bottom,
              left: stateBox.left,
              right: stateBox.right,
              top: stateBox.top,
            })}`,
          ];
    }),
  );

  expect(violations).toEqual([]);
};

const captureViewport = async (
  page: Page,
  testInfo: TestInfo,
  width: number,
  height: number,
  label: string,
): Promise<void> => {
  await page.setViewportSize({ width, height });
  await page.waitForTimeout(150);
  await expectNoDocumentOverflow(page);
  await expectStateActionsInsideCards(page);

  await testInfo.attach(label, {
    body: await page.screenshot({ fullPage: true }),
    contentType: 'image/png',
  });
};

const firstProductCard = (page: Page, productName: string) =>
  page.locator('.gt-product-card').filter({ hasText: productName }).first();

test('empty catalog renders truthful English states without layout overflow', async ({
  page,
}, testInfo) => {
  switchLocale('en_US');
  resetFixtures();

  await page.setViewportSize({ width: 1440, height: 1000 });
  await waitForHomepage(page);

  await expect(page.locator('html')).toHaveAttribute('data-gt-direction', 'ltr');
  await expect(page.locator('body')).toHaveClass(/gt-direction-ltr/);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'One marketplace. A more professional experience.',
    }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Shop by category' })).toBeVisible();
  await expect(page.getByText('No categories are published yet', { exact: true })).toBeVisible();
  await expect(
    page.getByText('No products are available in this section yet').first(),
  ).toBeVisible();
  await expect(page.locator('.gt-product-card')).toHaveCount(0);
  await expect(page.getByText('The catalog is not connected')).toHaveCount(0);
  await expect(page.locator('[data-gt-development-notice]')).toHaveCount(0);

  await captureViewport(page, testInfo, 1440, 1000, 'empty-en-1440');
  await captureViewport(page, testInfo, 320, 860, 'empty-en-320');
});

test('populated Arabic storefront supports merchandising, discovery, and responsive RTL rails', async ({
  page,
}, testInfo) => {
  seedFixtures();
  switchLocale('ar');

  await page.setViewportSize({ width: 1440, height: 1000 });
  await waitForHomepage(page);

  await expect(page.locator('html')).toHaveAttribute('data-gt-direction', 'rtl');
  await expect(page.locator('body')).toHaveClass(/gt-direction-rtl/);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'متجر واحد. تجربة أكثر احترافية.',
    }),
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'تسوق حسب القسم' })).toBeVisible();
  await expect(page.getByText('محتوى برعاية')).toBeVisible();
  await expect(page.getByText('GT Labs').first()).toBeVisible();
  await expect(page.getByText('GARHY Direct').first()).toBeVisible();
  await expect(page.locator('[data-gt-development-notice]')).toHaveCount(0);

  const productCards = page.locator('.gt-product-card');
  expect(await productCards.count()).toBeGreaterThanOrEqual(4);

  const headsetCard = firstProductCard(page, 'GT Gaming Headset');
  const laptopCard = firstProductCard(page, 'GT Performance Laptop');
  const speakerCard = firstProductCard(page, 'GT Home Speaker');

  await expect(headsetCard).toBeVisible();
  await expect(headsetCard.locator('.gt-product-card__discount')).toContainText('%');
  await expect(headsetCard.locator('a.gt-product-card__button')).toHaveClass(/ajax_add_to_cart/);
  await expect(laptopCard.locator('a.gt-product-card__button')).not.toHaveClass(/ajax_add_to_cart/);
  await expect(laptopCard.locator('a.gt-product-card__button')).toHaveAttribute(
    'href',
    /gt-e2e-performance-laptop/,
  );
  await expect(speakerCard.getByText('غير متوفر حاليًا')).toBeVisible();

  const headsetMedia = headsetCard.locator('[data-gt-media-loading]');
  await headsetMedia.scrollIntoViewIfNeeded();
  await expect(headsetMedia).not.toHaveClass(/is-loading/);
  await expect(headsetMedia.locator('img')).toHaveAttribute('src', /gt-e2e-gaming-headset\.svg/);

  await expect(page.locator('[data-gt-countdown-value]').first()).toHaveText(/^\d{2}:\d{2}:\d{2}$/);

  await page.setViewportSize({ width: 820, height: 900 });
  const rail = page.locator('#gt-home-best-sellers [data-gt-product-rail]');
  const nextControl = page.locator('#gt-home-best-sellers [data-gt-rail-action="next"]');
  await rail.scrollIntoViewIfNeeded();
  await expect(nextControl).toBeEnabled();
  const initialScroll = await rail.evaluate((element) => element.scrollLeft);
  await nextControl.click();
  await expect.poll(() => rail.evaluate((element) => element.scrollLeft)).not.toBe(initialScroll);

  await captureViewport(page, testInfo, 1440, 1000, 'populated-ar-1440');
  await captureViewport(page, testInfo, 1024, 900, 'populated-ar-1024');
  await captureViewport(page, testInfo, 768, 950, 'populated-ar-768');
  await captureViewport(page, testInfo, 430, 900, 'populated-ar-430');
  await captureViewport(page, testInfo, 390, 860, 'populated-ar-390');
  await captureViewport(page, testInfo, 320, 860, 'populated-ar-320');
});

test('populated English storefront performs AJAX add-to-cart and refreshes cart fragments', async ({
  page,
}, testInfo) => {
  seedFixtures();
  switchLocale('en_US');

  await page.setViewportSize({ width: 1440, height: 1000 });
  await waitForHomepage(page);

  await expect(page.locator('html')).toHaveAttribute('data-gt-direction', 'ltr');
  await expect(page.locator('body')).toHaveClass(/gt-direction-ltr/);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'One marketplace. A more professional experience.',
    }),
  ).toBeVisible();
  await expect(page.getByText('Sponsored content')).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Featured products' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'Best sellers' })).toBeVisible();
  await expect(page.getByRole('heading', { level: 2, name: 'New arrivals' })).toBeVisible();

  const headsetCard = firstProductCard(page, 'GT Gaming Headset');
  const addToCart = headsetCard.locator('a.ajax_add_to_cart');
  await addToCart.scrollIntoViewIfNeeded();

  const addToCartResponse = page.waitForResponse(
    (response) =>
      response.url().includes('wc-ajax=add_to_cart') && response.request().method() === 'POST',
  );
  await addToCart.click();
  expect((await addToCartResponse).ok()).toBe(true);

  await expect(addToCart).toHaveClass(/added/);
  await expect(page.locator('.gt-cart-count').first()).toHaveText('1');
  await expect(headsetCard.getByRole('link', { name: /view cart/i })).toBeVisible();

  await captureViewport(page, testInfo, 1440, 1000, 'populated-en-1440');
  await captureViewport(page, testInfo, 390, 860, 'populated-en-390');
});
