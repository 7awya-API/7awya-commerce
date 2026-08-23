import { expect, test } from '@playwright/test';

test('GT premium discovery stays dimensionally stable while coded rails move', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const discovery = page.locator('[data-gt-premium-discovery]:visible').first();
  await expect(discovery).toBeVisible();

  const interestRail = discovery.locator('[data-continuous-interest-rail]');
  await expect(interestRail).toBeVisible();
  const initialScroll = await interestRail.evaluate((element) => element.scrollLeft);
  await page.waitForTimeout(900);
  const movedScroll = await interestRail.evaluate((element) => element.scrollLeft);
  expect(movedScroll).toBeGreaterThan(initialScroll);

  const hero = page.locator('[data-home-hero-card]');
  const firstBox = await hero.boundingBox();
  await page.waitForTimeout(5200);
  const secondBox = await page.locator('[data-home-hero-card]').boundingBox();
  expect(firstBox?.height).toBe(secondBox?.height);
  expect(Math.round(secondBox?.height ?? 0)).toBe(174);

  const interestCards = discovery.locator('.gt-interest-card:visible');
  const heights = await interestCards.evaluateAll((cards) =>
    cards.slice(0, 8).map((card) => Math.round(card.getBoundingClientRect().height)),
  );
  expect(new Set(heights).size).toBe(1);
});

test('empty mobile cart uses the coded GT illustration instead of a raster hero', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/cart');

  const emptyCart = page.locator('[data-reference-empty-cart]:visible');
  await expect(emptyCart).toBeVisible();
  await expect(emptyCart.locator('[data-coded-cart-illustration]')).toBeVisible();
  await expect(emptyCart.locator('[data-coded-cart-illustration] img')).toHaveCount(0);
});
