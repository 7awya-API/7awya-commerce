import { expect, test, type Page } from '@playwright/test';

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

async function openMobileAuth(page: Page) {
  await page.getByRole('button', { name: /تسجيل الدخول \/ إنشاء حساب|Login \/ Sign up/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
}

test('selected phone country shows only flag and dial code while the menu keeps country names', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');
  await openMobileAuth(page);

  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(2);
  await page.getByRole('tab', { name: /Register|تسجيل جديد/ }).click();

  const countrySelect = page.locator('#r-phone-country');
  const countryDisplay = countrySelect.locator('xpath=..').locator('[data-phone-country-display]');
  await expect(countrySelect).toBeVisible();
  await expect(countryDisplay).toBeVisible();

  const omanOption = countrySelect.locator('option[value="OM"]');
  await expect(omanOption).toHaveCount(1);
  expect((await omanOption.textContent()) ?? '').toMatch(/Oman|عُمان/);

  await countrySelect.selectOption('OM');
  await expect(countrySelect).toHaveValue('OM');
  await expect(countryDisplay).toContainText('🇴🇲');
  await expect(countryDisplay).toContainText('+968');

  const selectedDisplayText = (await countryDisplay.innerText()).replace(/\s+/g, ' ').trim();
  expect(selectedDisplayText).not.toMatch(/Oman|عُمان/);
});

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
