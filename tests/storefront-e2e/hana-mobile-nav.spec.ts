import { expect, test } from '@playwright/test';

const HANA_AI_URL = 'https://garhy-gpt-oss-cloud.vercel.app/';

test('Hana AI is the centered seventh-navigation focal action and routes to the production assistant', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const nav = page.locator('[data-reference-bottom-nav]');
  await expect(nav).toBeVisible();
  await expect(nav.locator('li')).toHaveCount(7);

  const navOrder = await nav
    .locator('[data-mobile-nav-item]')
    .evaluateAll((elements) =>
      elements.map((element) => element.getAttribute('data-mobile-nav-item')),
    );
  expect(navOrder).toEqual(['home', 'categories', 'offers', 'hana', 'whatsapp', 'account', 'cart']);

  const hana = page.locator('[data-hana-nav-trigger]');
  await expect(hana).toBeVisible();
  await expect(hana).toHaveAttribute('aria-haspopup', 'dialog');
  await expect(hana).toHaveAttribute('aria-controls', 'gt-bot-storefront-dialog');

  const portraitShell = hana.locator('[data-hana-nav-portrait]');
  const portraitImage = portraitShell.locator('img');
  await expect(portraitShell).toBeVisible();
  await expect(portraitImage).toBeVisible();
  await expect(portraitImage).toHaveAttribute('src', '/assets/hana-ai-nav-96.svg');
  await expect(portraitImage).toHaveAttribute('fetchpriority', 'low');

  const hanaLabel = hana.locator('[data-hana-nav-label]');
  await expect(hanaLabel).toBeVisible();
  await expect(hanaLabel).toHaveText('Hana AI');

  const whatsapp = page.locator('[data-whatsapp-nav-trigger]');
  await expect(whatsapp).toBeVisible();
  await expect(whatsapp).toHaveAttribute('href', 'https://wa.me/201222339088');
  await expect(whatsapp.locator('[data-whatsapp-nav-icon]')).toBeVisible();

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

  await page.route('https://garhy-gpt-oss-cloud.vercel.app/**', async (route) => {
    await route.fulfill({
      status: 200,
      contentType: 'text/html',
      body: '<!doctype html><html><head><title>Hana GARHY TECH</title></head><body><main>Hana production assistant</main></body></html>',
    });
  });

  await Promise.all([page.waitForURL(HANA_AI_URL), hana.click()]);
  await expect(page).toHaveURL(HANA_AI_URL);
  await expect(page).toHaveTitle('Hana GARHY TECH');
});
