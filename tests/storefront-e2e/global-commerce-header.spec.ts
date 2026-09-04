import { expect, test } from '@playwright/test';

for (const viewport of [
  { width: 320, height: 800 },
  { width: 390, height: 844 },
  { width: 1024, height: 900 },
]) {
  test(`global commerce header stays usable at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');

    const header = page.locator('[data-global-commerce-header]:visible').first();
    await expect(header).toBeVisible();
    await expect(page.locator('[data-global-smart-search-trigger]:visible').first()).toBeVisible();
    await expect(page.locator('[data-garhy-market-trigger]:visible').first()).toBeVisible();
    await expect(page.locator('[data-global-language-toggle]:visible').first()).toBeVisible();
    await expect(page.locator('[data-gt-balance-chip]:visible').first()).toBeVisible();

    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 1,
    );
    expect(hasOverflow).toBe(false);
  });
}

for (const viewport of [
  { width: 390, height: 844 },
  { width: 1024, height: 900 },
]) {
  test(`language toggle switches AR to EN and back at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.addInitScript(() => {
      // Seed an explicit Arabic visitor choice. The Playwright browser locale is
      // en-US, so commerce hydration will independently detect the US market and
      // attempt an English market locale. This proves the UI-language preference
      // remains authoritative across that competing hydration path.
      window.localStorage.setItem('gt.ui-language.v1', 'ar');
      window.localStorage.setItem('rw_lang', 'ar');
    });
    await page.goto('/');

    const html = page.locator('html');
    const toggle = page.locator('[data-global-language-toggle]:visible').first();

    await expect(toggle).toBeVisible();
    await expect(html).toHaveAttribute('lang', /^ar(?:-|$)/);
    await expect(html).toHaveAttribute('dir', 'rtl');

    await toggle.click();

    await expect(html).toHaveAttribute('lang', /^en(?:-|$)/);
    await expect(html).toHaveAttribute('dir', 'ltr');
    await expect(toggle).toHaveAttribute('aria-label', 'تغيير لغة المتجر إلى العربية');
    await expect(toggle.locator('[data-language-active="true"]')).toHaveText('EN');

    if (viewport.width >= 768) {
      await expect(
        page.getByText('A faster store. Clearer categories. Simpler shopping.'),
      ).toBeVisible();
    } else {
      await expect(page.getByText('Shop through a faster, clearer marketplace')).toBeVisible();
    }

    await toggle.click();

    await expect(html).toHaveAttribute('lang', /^ar(?:-|$)/);
    await expect(html).toHaveAttribute('dir', 'rtl');
    await expect(toggle).toHaveAttribute('aria-label', 'Switch the storefront to English');
    await expect(toggle.locator('[data-language-active="true"]')).toHaveText('AR');
  });
}

test('GT Balance stays fail-closed without a configured ledger API', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const balance = page.locator('[data-gt-balance-chip]:visible').first();
  await expect(balance).toBeVisible();
  await expect(balance).not.toContainText(/OMR\s+\d|AED\s+\d|SAR\s+\d|EGP\s+\d/i);
});
