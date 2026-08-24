import { expect, test } from '@playwright/test';

test('Hana desktop navigation opens one focus-managed panel with no floating duplicate', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');

  await expect(page.locator('[data-gt-bot-float]')).toHaveCount(0);
  await expect(page.locator('[data-gt-bot-panel]')).toHaveCount(0);

  const trigger = page.locator('[data-hana-desktop-trigger]');
  await expect(trigger).toBeVisible();
  await expect(trigger).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(trigger).toHaveAttribute('aria-controls', 'gt-bot-storefront-dialog');
  await trigger.focus();
  await trigger.press('Enter');

  const dialog = page.getByRole('dialog', { name: /Hana AI/ });
  await expect(dialog).toBeVisible();
  await expect(page.locator('[data-gt-bot-panel]')).toHaveCount(1);
  await expect(page.getByRole('button', { name: /إغلاق GT BOT|Close GT BOT/ })).toBeFocused();

  const dialogBox = await dialog.boundingBox();
  expect(dialogBox).not.toBeNull();
  if (!dialogBox) throw new Error('GT BOT panel has no bounding box');
  expect(dialogBox.x).toBeGreaterThanOrEqual(11);
  expect(dialogBox.y).toBeGreaterThanOrEqual(11);
  expect(dialogBox.x + dialogBox.width).toBeLessThanOrEqual(1013);
  expect(dialogBox.y + dialogBox.height).toBeLessThanOrEqual(889);

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
  await expect(page.locator('[data-gt-bot-float]')).toHaveCount(0);
});
