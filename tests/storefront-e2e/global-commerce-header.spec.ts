import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 320, height: 800 },
  { width: 390, height: 844 },
  { width: 1024, height: 900 },
]) {
  test(`global commerce header stays usable at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');

    const header = page.locator('[data-global-commerce-header]').first();
    await expect(header).toBeVisible();
    await expect(page.locator('[data-global-smart-search-trigger]').first()).toBeVisible();
    await expect(page.locator('[data-garhy-market-trigger]').first()).toBeVisible();
    await expect(page.locator('[data-global-language-toggle]').first()).toBeVisible();
    await expect(page.locator('[data-gt-balance-chip]').first()).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasOverflow).toBe(false);
  });
}

test('GT Balance stays fail-closed without a configured ledger API', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const balance = page.locator('[data-gt-balance-chip]').first();
  await expect(balance).toBeVisible();
  await expect(balance).not.toContainText(/OMR\s+\d|AED\s+\d|SAR\s+\d|EGP\s+\d/i);
});
