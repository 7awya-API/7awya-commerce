import { expect, test } from '@playwright/test';

test('HANA is a full-body floating assistant outside the mobile navigation', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const nav = page.locator('[data-reference-bottom-nav]');
  await expect(nav).toBeVisible();
  await expect(nav.locator('li')).toHaveCount(5);

  const navOrder = await nav
    .locator('[data-mobile-nav-item]')
    .evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('data-mobile-nav-item')),
    );
  expect(navOrder).toEqual(['home', 'categories', 'offers', 'account', 'cart']);
  await expect(page.locator('[data-hana-nav-trigger]')).toHaveCount(0);

  const hana = page.locator('[data-hana-fullbody-float]');
  await expect(hana).toBeVisible();
  await expect(hana).toHaveAttribute('aria-label', /HANA/);
  await expect(hana.locator('[data-hana-figure]')).toHaveAttribute(
    'src',
    '/assets/hana-states/default.webp',
  );

  const figureBox = await hana.locator('[data-hana-figure]').boundingBox();
  expect(figureBox).not.toBeNull();
  if (!figureBox) throw new Error('HANA full-body figure has no bounding box');
  expect(figureBox.height).toBeGreaterThanOrEqual(60);

  await expect(page.locator('[data-gt-bot-panel]')).toHaveCount(0);
  await hana.click();
  const panel = page.locator('[data-gt-bot-panel]');
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-hana-panel-figure]')).toBeVisible();
  await expect(panel.getByText('HANA', { exact: true })).toBeVisible();
  await expect(panel.locator('[data-hana-quick-actions]')).toBeVisible();

  // A guest can search the published fixture catalog without signing in or invoking AI.
  const input = panel.getByRole('textbox', { name: /HANA/ });
  await expect(input).toBeVisible();
  await input.fill('GARHY');
  await panel.getByRole('button', { name: /إرسال|Send/ }).click();
  await expect(panel.getByRole('link', { name: /GARHY/ }).first()).toBeVisible();
});
