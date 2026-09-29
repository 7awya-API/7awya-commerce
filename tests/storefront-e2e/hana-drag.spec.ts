import { expect, test } from '@playwright/test';

test('HANA full-body launcher coexists with the canonical desktop assistant route', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');

  const floatingHana = page.locator('[data-hana-fullbody-float]');
  await expect(floatingHana).toBeVisible();
  await expect(page.locator('[data-gt-bot-panel]')).toHaveCount(0);

  const trigger = page.locator('[data-hana-desktop-trigger]');
  await expect(trigger).toBeVisible();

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
