import { expect, test } from '@playwright/test';

import { resetFixtures, switchLocale } from './support/wp-env';

test.describe.configure({ mode: 'serial' });

test('GT BOT stays locked for guests and rejects unauthenticated API calls', async ({ page }) => {
  switchLocale('en_US');
  resetFixtures();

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

  const bot = page.locator('[data-gt-bot]');
  await expect(bot).toHaveAttribute('data-gt-bot-authenticated', 'false');

  await bot.locator('[data-gt-bot-launcher]').click();
  await expect(bot.locator('[data-gt-bot-panel]')).toBeVisible();
  await expect(bot.locator('[data-gt-bot-form]')).toHaveCount(0);
  await expect(bot.locator('.gt-bot__actions a')).toHaveCount(1);

  const accountLink = bot.locator('.gt-bot__actions a').first();
  await expect(accountLink).toHaveAttribute('href', /my-account|wp-login/);

  const response = await page.request.post('/wp-json/gt-marketplace/v1/assistant', {
    data: { message: 'show me a product' },
  });
  expect(response.status()).toBe(401);
});
