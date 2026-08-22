import { expect, test } from '@playwright/test';

test('Hana AI is a standout sixth mobile navigation action and opens GT BOT safely', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const nav = page.locator('[data-reference-bottom-nav]');
  await expect(nav).toBeVisible();
  await expect(nav.locator('li')).toHaveCount(6);

  const hana = page.locator('[data-hana-nav-trigger]');
  await expect(hana).toBeVisible();
  await expect(hana).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(hana).not.toHaveAttribute('aria-controls', /.+/);

  const portrait = hana.locator('[data-hana-nav-portrait] img');
  await expect(portrait).toBeVisible();
  await expect(portrait).toHaveAttribute('src', '/assets/hana-ai-nav-96.svg');
  await expect(portrait).toHaveAttribute('fetchpriority', 'low');

  const portraitBox = await portrait.boundingBox();
  expect(portraitBox).not.toBeNull();
  if (!portraitBox) throw new Error('Hana navigation portrait has no bounding box');
  expect(portraitBox.width).toBeGreaterThanOrEqual(50);
  expect(portraitBox.height).toBeGreaterThanOrEqual(50);

  const legacyFloatingTrigger = page.locator('[data-gt-bot-float] > button');
  await expect(legacyFloatingTrigger).toBeHidden();

  await hana.click();
  const dialog = page.getByRole('dialog', { name: 'GT BOT' });
  await expect(dialog).toBeVisible();

  const [dialogBox, navBox] = await Promise.all([dialog.boundingBox(), nav.boundingBox()]);
  expect(dialogBox).not.toBeNull();
  expect(navBox).not.toBeNull();
  if (!dialogBox || !navBox) throw new Error('Hana dialog or bottom nav has no bounding box');

  expect(dialogBox.x).toBeGreaterThanOrEqual(11);
  expect(dialogBox.x + dialogBox.width).toBeLessThanOrEqual(379);
  expect(dialogBox.y).toBeGreaterThanOrEqual(11);
  expect(dialogBox.y + dialogBox.height).toBeLessThanOrEqual(navBox.y + 1);
});
