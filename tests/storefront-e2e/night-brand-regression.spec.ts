import { expect, test, type Locator, type Page } from '@playwright/test';

const OLD_BRAND_ASSETS = [
  'app-cover.webp',
  'garhy-tech-logo.webp',
  'gt-developer-mark.webp',
  'gt-hero-emblem.webp',
  'og-garhy-tech.jpg',
] as const;

async function selectStoredMarket(page: Page) {
  await page.addInitScript(() => {
    window.localStorage.setItem('rwgh.country.v1', JSON.stringify('SA'));
  });
}

async function switchToNight(page: Page) {
  const toggle = page.locator('[data-appearance-toggle]:visible').first();
  await expect(toggle).toBeVisible();
  await toggle.click();
  await toggle.click();
  await expect.poll(() => page.locator('html').getAttribute('data-gt-appearance')).toBe('night');
  await expect(page.locator('html')).toHaveClass(/dark/);
}

async function expectDarkSurface(locator: Locator) {
  const color = await locator.evaluate((element) => getComputedStyle(element).backgroundColor);
  expect(color).not.toBe('rgb(255, 255, 255)');
  expect(color).not.toBe('rgba(255, 255, 255, 1)');
}

test('Night mode keeps the mobile marketplace structurally dark and readable', async ({ page }) => {
  await selectStoredMarket(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await switchToNight(page);

  const home = page.locator('[data-reference-mobile-home]');
  await expect(home).toBeVisible();
  await expectDarkSurface(home);

  const visibleSections = home.locator('section:visible');
  const count = await visibleSections.count();
  expect(count).toBeGreaterThanOrEqual(3);
  for (let index = 0; index < Math.min(count, 6); index += 1) {
    await expectDarkSurface(visibleSections.nth(index));
  }

  const categoryTitle = home.getByRole('heading', { name: /تسوق حسب القسم|Shop by category/ });
  await expect(categoryTitle).toBeVisible();
  const textColor = await categoryTitle.evaluate((element) => getComputedStyle(element).color);
  expect(textColor).not.toBe('rgb(23, 23, 23)');

  await page.screenshot({ path: 'storefront-test-results/night-brand-390.png', fullPage: true });
});

test('every general storefront brand image uses the compressed canonical GARHY emblem', async ({
  page,
}) => {
  await selectStoredMarket(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/');
  await switchToNight(page);

  const brandImages = page.locator('img[data-primary-brand-image]:visible');
  const brandCount = await brandImages.count();
  expect(brandCount).toBeGreaterThanOrEqual(1);

  for (let index = 0; index < brandCount; index += 1) {
    await expect(brandImages.nth(index)).toHaveAttribute('src', '/assets/garhy-primary-brand.webp');
    const dimensions = await brandImages.nth(index).evaluate((image) => {
      const element = image as HTMLImageElement;
      return { naturalWidth: element.naturalWidth, naturalHeight: element.naturalHeight };
    });
    expect(dimensions.naturalWidth).toBeGreaterThan(0);
    expect(dimensions.naturalHeight).toBeGreaterThan(0);
  }

  const allSources = await page
    .locator('img')
    .evaluateAll((images) =>
      images.map((image) => (image as HTMLImageElement).getAttribute('src') || ''),
    );
  for (const oldAsset of OLD_BRAND_ASSETS) {
    expect(allSources.some((source) => source.includes(oldAsset))).toBe(false);
  }

  await page.screenshot({
    path: 'storefront-test-results/night-brand-desktop-1440.png',
    fullPage: true,
  });
});
