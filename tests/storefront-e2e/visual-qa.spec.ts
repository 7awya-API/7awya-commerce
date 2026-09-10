import { expect, test, type Page } from '@playwright/test';

const widths = [320, 390, 430, 768, 1024, 1440] as const;
const appearances = ['day', 'sunset', 'night'] as const;
const locales = ['ar', 'en'] as const;

async function usePresentation(
  page: Page,
  mode: (typeof appearances)[number],
  locale: (typeof locales)[number],
) {
  await page.evaluate(
    ({ appearance, language }) => {
      window.localStorage.setItem('theme', appearance);
      window.localStorage.setItem('gt.ui-language.v1', language);
      window.localStorage.setItem('rw_lang', language);
    },
    { appearance: mode, language: locale },
  );
  await page.reload();
  await expect.poll(() => page.locator('html').getAttribute('data-gt-appearance')).toBe(mode);
  await expect(page.locator('html')).toHaveAttribute('dir', locale === 'ar' ? 'rtl' : 'ltr');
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

    for (const locale of locales) {
      for (const mode of appearances) {
        await usePresentation(page, mode, locale);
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
          path: `storefront-test-results/visual-home-${locale}-${mode}-${width}.png`,
          fullPage: true,
        });
      }
    }
  });
}

test('visual QA captures Agro, Automotive and Empty Cart theme parity', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/catalog');

  for (const locale of locales) {
    for (const mode of appearances) {
      await usePresentation(page, mode, locale);
      await expectNoHorizontalOverflow(page);
      await expect(
        page.locator('[data-growth-category-card="agricultural-seeds"]:visible'),
      ).toBeVisible();
      await expect(
        page.locator('[data-growth-category-card="automotive-parts"]:visible'),
      ).toBeVisible();
      if (mode === 'night') await expectNoWhiteNightSections(page);
      await page.screenshot({
        path: `storefront-test-results/visual-catalog-zones-${locale}-${mode}-390.png`,
        fullPage: true,
      });

      await page.goto('/cart');
      await expect(page.locator('[data-reference-empty-cart]:visible')).toBeVisible();
      await page.screenshot({
        path: `storefront-test-results/visual-empty-cart-${locale}-${mode}-390.png`,
        fullPage: true,
      });
      await page.goto('/catalog');
    }
  }

  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/cart');
  await usePresentation(page, 'day', 'en');
  await expect(page.locator('[data-desktop-empty-cart]:visible')).toBeVisible();
  await page.screenshot({
    path: 'storefront-test-results/visual-empty-cart-en-day-1024.png',
    fullPage: true,
  });
});

test('visual QA captures auth and OTP surfaces in Arabic and English', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');

  for (const locale of locales) {
    for (const mode of appearances) {
      await usePresentation(page, mode, locale);
      await expectNoHorizontalOverflow(page);
      await expect(page.locator('[data-reference-account-guest]')).toBeVisible();
      await page.screenshot({
        path: `storefront-test-results/visual-auth-${locale}-${mode}-390.png`,
        fullPage: true,
      });
    }

    // Visual state only: no provider response or successful authentication is simulated.
    await page.evaluate(() => {
      window.sessionStorage.setItem(
        'gt.auth.email-otp.pending.v1',
        JSON.stringify({ email: 'visual.qa@example.com', resendAt: Date.now() + 60_000 }),
      );
    });
    await usePresentation(page, 'day', locale);
    await page.getByRole('button', { name: /تسجيل الدخول.*إنشاء حساب|Login.*Sign up/ }).click();
    await expect(page.locator('[data-email-otp-form]:visible')).toHaveAttribute(
      'data-otp-step',
      'code',
    );
    await page.screenshot({
      path: `storefront-test-results/visual-auth-otp-${locale}-day-390.png`,
      fullPage: true,
    });
    await page.evaluate(() => window.sessionStorage.removeItem('gt.auth.email-otp.pending.v1'));
  }
});

test('high-DPR mobile masthead selects the sharp production source', async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
  });
  try {
    await page.goto('/');
    const image = page.locator('[data-mobile-masthead-image]');
    await expect(image).toBeVisible();
    const media = await image.evaluate(async (element: HTMLImageElement) => {
      const response = await fetch(element.currentSrc, { cache: 'force-cache' });
      if (!response.ok) throw new Error(`Failed to fetch masthead source: ${response.status}`);
      const bitmap = await createImageBitmap(await response.blob());
      const result = {
        currentSrc: element.currentSrc,
        sourceWidth: bitmap.width,
        sourceHeight: bitmap.height,
        renderedWidth: element.getBoundingClientRect().width,
      };
      bitmap.close();
      return result;
    });
    expect(media.currentSrc).toContain('/assets/gt-mobile-header-hd.webp');
    expect(media.sourceWidth).toBeGreaterThanOrEqual(1_700);
    expect(media.sourceHeight).toBeGreaterThanOrEqual(800);
    expect(media.sourceWidth / media.renderedWidth).toBeGreaterThanOrEqual(4);
    await page.screenshot({
      path: 'storefront-test-results/visual-mobile-masthead-high-dpr-390.png',
    });
  } finally {
    await page.close();
  }
});
