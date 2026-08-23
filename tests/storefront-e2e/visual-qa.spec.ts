import { expect, test, type Page } from '@playwright/test';

const widths = [320, 390, 430, 768, 1024, 1440] as const;
const appearances = ['day', 'sunset', 'night'] as const;

async function useAppearance(page: Page, mode: (typeof appearances)[number]) {
  await page.evaluate((value) => window.localStorage.setItem('theme', value), mode);
  await page.reload();
  await expect.poll(() => page.locator('html').getAttribute('data-gt-appearance')).toBe(mode);
}

async function expectNoHorizontalOverflow(page: Page) {
  const width = await page.evaluate(() => ({
    client: document.documentElement.clientWidth,
    scroll: document.documentElement.scrollWidth,
  }));
  expect(width.scroll).toBeLessThanOrEqual(width.client + 1);
}

async function expectNoWhiteNightSections(page: Page) {
  const whiteSections = await page.evaluate(() =>
    Array.from(
      document.querySelectorAll<HTMLElement>(
        '[data-reference-mobile-home] > section, [data-reference-commerce-rail], [data-marketplace-universe], [data-gt-growth-category-zones] > section, [data-reference-product-card], [data-commerce-product-card]',
      ),
    )
      .filter((element) => {
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return false;
        const style = getComputedStyle(element);
        return ['rgb(255, 255, 255)', 'rgba(255, 255, 255, 1)'].includes(style.backgroundColor);
      })
      .map((element) => element.getAttribute('data-reference-commerce-rail') ?? element.tagName),
  );
  expect(whiteSections).toEqual([]);
}

for (const width of widths) {
  test(`visual QA captures GT surfaces at ${width}px across all appearances`, async ({ page }) => {
    await page.setViewportSize({ width, height: width <= 430 ? 844 : 900 });
    await page.goto('/');

    for (const mode of appearances) {
      await useAppearance(page, mode);
      await expectNoHorizontalOverflow(page);
      await expect(page.locator('[data-global-smart-search-trigger]:visible')).toBeVisible();
      await expect(page.locator('[data-gt-premium-discovery]:visible')).toBeVisible();
      await expect(page.locator('[data-continuous-interest-rail]:visible')).toBeVisible();
      const productCardSelector =
        width < 768
          ? '[data-reference-product-card]:visible'
          : '[data-commerce-product-card]:visible';
      await expect(page.locator(productCardSelector).first()).toBeVisible();

      if (width < 768) {
        await expect(page.locator('[data-home-auto-hero]')).toBeVisible();
        await expect(page.locator('[data-reference-bottom-nav]')).toBeVisible();
      } else {
        await expect(page.locator('[data-brand-hero]')).toBeVisible();
        await expect(page.locator('[data-marketplace-universe]')).toBeVisible();
        await expect(page.locator('footer')).toBeVisible();
      }

      if (mode === 'night') await expectNoWhiteNightSections(page);
      await page.screenshot({
        path: `storefront-test-results/visual-home-${mode}-${width}.png`,
        fullPage: true,
      });
    }
  });
}

test('visual QA captures Agro, Automotive and Empty Cart theme parity', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/catalog');

  for (const mode of appearances) {
    await useAppearance(page, mode);
    await expectNoHorizontalOverflow(page);
    await expect(
      page.locator('[data-growth-category-card="agricultural-seeds"]:visible'),
    ).toBeVisible();
    await expect(
      page.locator('[data-growth-category-card="automotive-parts"]:visible'),
    ).toBeVisible();
    if (mode === 'night') await expectNoWhiteNightSections(page);
    await page.screenshot({
      path: `storefront-test-results/visual-catalog-zones-${mode}-390.png`,
      fullPage: true,
    });

    await page.goto('/cart');
    await expect(page.locator('[data-reference-empty-cart]:visible')).toBeVisible();
    await page.screenshot({
      path: `storefront-test-results/visual-empty-cart-${mode}-390.png`,
      fullPage: true,
    });
    await page.goto('/catalog');
  }

  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/cart');
  await useAppearance(page, 'day');
  await expect(page.locator('[data-desktop-empty-cart]:visible')).toBeVisible();
  await page.screenshot({
    path: 'storefront-test-results/visual-empty-cart-day-1024.png',
    fullPage: true,
  });
});
