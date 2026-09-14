import { expect, test } from '@playwright/test';

const MARKET_CODES = [
  'SA',
  'AE',
  'EG',
  'KW',
  'QA',
  'OM',
  'BH',
  'MA',
  'DZ',
  'TN',
  'TR',
  'IT',
  'FR',
  'GB',
  'SE',
  'CZ',
  'CH',
  'CA',
  'US',
  'CN',
  'JP',
  'KR',
  'MY',
  'TW',
] as const;

test('professional mobile market selector exposes all canonical markets in a portal-backed grid', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('rwgh.country.v1', JSON.stringify('SA'));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');

  const trigger = page.locator('[data-garhy-market-trigger]:visible');
  const value = trigger.locator('[data-garhy-market-value]');
  await expect(trigger).toHaveCount(1);
  await expect(trigger).toBeVisible();
  await expect(trigger).toContainText('🇸🇦');
  await expect(trigger).toContainText('SA');
  await expect(value).toHaveText('SAR');

  await trigger.click();

  const mobileShell = page.locator('[data-garhy-market-mobile-shell]');
  const selector = mobileShell.locator('[data-garhy-market-selector]');
  const marketList = selector.locator('[data-garhy-market-list]');
  await expect(mobileShell).toBeVisible();
  await expect(selector).toBeVisible();
  await expect(selector).toHaveAttribute('data-market-count', String(MARKET_CODES.length));
  await expect(marketList).toHaveAttribute('data-market-layout', 'mobile-grid');

  const markets = selector.locator('[data-market-code]');
  await expect(markets).toHaveCount(MARKET_CODES.length);

  for (const code of MARKET_CODES) {
    await expect(selector.locator(`[data-market-code="${code}"]`)).toHaveCount(1);
  }

  const taiwan = selector.locator('[data-market-code="TW"]');
  await taiwan.scrollIntoViewIfNeeded();
  await taiwan.click();
  await expect(mobileShell).toHaveCount(0);
  await expect(trigger).toContainText('🇹🇼');
  await expect(trigger).toContainText('TW');
  await expect(value).toHaveText('TWD');
});
