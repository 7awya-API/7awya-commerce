import { expect, test } from '@playwright/test';

test('Hana desktop navigation routes to the canonical production assistant', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');

  await expect(page.locator('[data-gt-bot-float]')).toHaveCount(0);
  await expect(page.locator('[data-gt-bot-panel]')).toHaveCount(0);

  const trigger = page.locator('[data-hana-desktop-trigger]');
  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(trigger).toHaveAttribute('aria-controls', 'gt-bot-storefront-dialog');

  const hanaUrl = new URL('/hana', page.url()).toString();
  await page.route('**/hana', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><html><head><title>Hana GARHY TECH</title></head><body><main>Hana production assistant</main></body></html>',
    });
  });

  await trigger.focus();
  await Promise.all([page.waitForURL(hanaUrl), trigger.press('Enter')]);
  await expect(page).toHaveURL(hanaUrl);
  await expect(page).toHaveTitle('Hana GARHY TECH');
});
