import { expect, test } from '@playwright/test';

test('Hana AI is the centered six-navigation focal action and routes to the canonical assistant', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const nav = page.locator('[data-reference-bottom-nav]');
  await expect(nav).toBeVisible();
  await expect(nav.locator('li')).toHaveCount(6);

  const navOrder = await nav
    .locator('[data-mobile-nav-item]')
    .evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('data-mobile-nav-item')),
    );
  expect(navOrder).toEqual(['home', 'categories', 'offers', 'hana', 'account', 'cart']);

  const hana = page.locator('[data-hana-nav-trigger]');
  await expect(hana).toBeVisible();

  const portraitShell = hana.locator('[data-hana-nav-portrait]');
  const portraitImage = portraitShell.locator('img');
  await expect(portraitShell).toBeVisible();
  await expect(portraitImage).toBeVisible();
  await expect(portraitImage).toHaveAttribute('src', '/assets/hana-ai-nav-96.svg');
  await expect(portraitImage).toHaveAttribute('fetchpriority', 'low');

  const hanaLabel = hana.locator('[data-hana-nav-label]');
  await expect(hanaLabel).toBeVisible();
  await expect(hanaLabel).toHaveText('Hana AI');

  await expect(page.locator('[data-whatsapp-nav-trigger]')).toHaveCount(0);

  const [portraitBox, labelBox, navBox] = await Promise.all([
    portraitShell.boundingBox(),
    hanaLabel.boundingBox(),
    nav.boundingBox(),
  ]);
  expect(portraitBox).not.toBeNull();
  expect(labelBox).not.toBeNull();
  expect(navBox).not.toBeNull();
  if (!portraitBox || !labelBox || !navBox) {
    throw new Error('Hana portrait, label or bottom nav has no bounding box');
  }

  expect(portraitBox.width).toBeGreaterThanOrEqual(47);
  expect(portraitBox.width).toBeLessThanOrEqual(49);
  expect(portraitBox.height).toBeGreaterThanOrEqual(47);
  expect(portraitBox.height).toBeLessThanOrEqual(49);

  const portraitCenter = portraitBox.x + portraitBox.width / 2;
  const labelCenter = labelBox.x + labelBox.width / 2;
  const navCenter = navBox.x + navBox.width / 2;
  expect(Math.abs(portraitCenter - navCenter)).toBeLessThanOrEqual(2);
  expect(Math.abs(labelCenter - navCenter)).toBeLessThanOrEqual(2);

  expect(labelBox.y).toBeGreaterThanOrEqual(portraitBox.y + portraitBox.height + 4);
  expect(labelBox.y + labelBox.height).toBeLessThanOrEqual(navBox.y + navBox.height - 4);

  await expect(page.locator('[data-gt-bot-float]')).toHaveCount(0);
  await expect(page.locator('[data-gt-bot-panel]')).toHaveCount(0);

  const hanaUrl = new URL('/hana', page.url()).toString();
  await page.route('**/hana', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><html><head><title>Hana GARHY TECH</title></head><body><main>Hana production assistant</main></body></html>',
    });
  });

  await Promise.all([page.waitForURL(hanaUrl), hana.click()]);
  await expect(page).toHaveURL(hanaUrl);
  await expect(page).toHaveTitle('Hana GARHY TECH');
});
