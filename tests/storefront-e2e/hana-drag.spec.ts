import { expect, test } from '@playwright/test';

test('Hana AI desktop floating control supports long-press drag and persists its safe viewport position', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/');

  const bot = page.locator('[data-gt-bot-float]');
  const trigger = page.getByRole('button', { name: /فتح GT BOT|Open GT BOT/ });
  await expect(bot).toBeVisible();
  await expect(trigger).toBeVisible();

  const before = await bot.boundingBox();
  expect(before).not.toBeNull();
  if (!before) throw new Error('Hana floating control has no initial bounding box');

  await page.mouse.move(before.x + before.width / 2, before.y + before.height / 2);
  await page.mouse.down();
  await page.waitForTimeout(450);
  await expect(bot).toHaveAttribute('data-gt-bot-dragging', 'true');
  await page.mouse.move(170, 260, { steps: 6 });
  await page.mouse.up();
  await expect(bot).toHaveAttribute('data-gt-bot-dragging', 'false');

  const after = await bot.boundingBox();
  expect(after).not.toBeNull();
  if (!after) throw new Error('Hana floating control has no dragged bounding box');

  expect(Math.hypot(after.x - before.x, after.y - before.y)).toBeGreaterThan(40);
  expect(after.x).toBeGreaterThanOrEqual(7);
  expect(after.y).toBeGreaterThanOrEqual(7);
  expect(after.x + after.width).toBeLessThanOrEqual(1017);
  expect(after.y + after.height).toBeLessThanOrEqual(893);
  await expect(page.getByRole('dialog', { name: 'GT BOT' })).toHaveCount(0);

  const stored = await page.evaluate(() => {
    const raw = window.localStorage.getItem('gt.hana.position.v1');
    return raw ? (JSON.parse(raw) as { x: number; y: number }) : null;
  });
  expect(stored).not.toBeNull();
  expect(stored?.x).toBeCloseTo(after.x, 0);
  expect(stored?.y).toBeCloseTo(after.y, 0);

  await page.reload();
  await expect(bot).toBeVisible();
  await expect
    .poll(async () => {
      const box = await bot.boundingBox();
      return box ? { x: Math.round(box.x), y: Math.round(box.y) } : null;
    })
    .toEqual({ x: Math.round(after.x), y: Math.round(after.y) });

  await trigger.click();
  const dialog = page.getByRole('dialog', { name: 'GT BOT' });
  await expect(dialog).toBeVisible();
  const dialogBox = await dialog.boundingBox();
  expect(dialogBox).not.toBeNull();
  if (!dialogBox) throw new Error('GT BOT dialog has no bounding box');
  expect(dialogBox.x).toBeGreaterThanOrEqual(11);
  expect(dialogBox.y).toBeGreaterThanOrEqual(11);
  expect(dialogBox.x + dialogBox.width).toBeLessThanOrEqual(1013);
  expect(dialogBox.y + dialogBox.height).toBeLessThanOrEqual(889);
});
