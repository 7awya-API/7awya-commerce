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

async function openRegistration(page: Page) {
  await page.getByRole('button', { name: /تسجيل الدخول \/ إنشاء حساب|Login \/ Sign up/ }).click();
  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(2);
  await page.getByRole('tab', { name: /Register|تسجيل جديد/ }).click();
}

test('phone input enforces canonical market digit limits', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');
  await openRegistration(page);

  const country = page.locator('#r-phone-country');
  const input = page.locator('#r-phone');
  const display = page.locator('[data-phone-country-display]').last();

  await expect(country).toBeVisible();
  await expect(input).toBeVisible();
  await expect(country.locator('option')).toHaveCount(MARKET_CODES.length);

  for (const iso2 of MARKET_CODES) {
    await expect(country.locator(`option[value="${iso2}"]`)).toHaveCount(1);
  }
  await expect(country.locator('option[value="DE"]')).toHaveCount(0);

  await country.selectOption('EG');
  await expect(country).toHaveValue('EG');
  await expect(display).toContainText('+20');
  await expect(display).not.toContainText('مصر');
  await expect(input).toHaveAttribute('maxlength', '11');
  await expect(input).toHaveAttribute('data-phone-max-digits', '11');
  await expect(input).toHaveAttribute('data-phone-allowed-lengths', '11');
  await expect(input).toHaveAttribute('placeholder', 'XXXXXXXXXXX');

  const syntheticOverlength = ['012', '23344556', '67788'].join('');
  await input.fill(syntheticOverlength);
  await expect(input).toHaveValue(syntheticOverlength.slice(0, 11));

  await country.selectOption('OM');
  await expect(country).toHaveValue('OM');
  await expect(display).toContainText('+968');
  await expect(display).not.toContainText('عُمان');
  await expect(input).toHaveAttribute('maxlength', '8');
  await expect(input).toHaveAttribute('data-phone-max-digits', '8');
  await expect(input).toHaveAttribute('data-phone-allowed-lengths', '8');
  await expect(input).toHaveAttribute('placeholder', 'XXXXXXXX');
  await expect(input).toHaveValue(syntheticOverlength.slice(0, 8));

  await input.fill('921234567890');
  await expect(input).toHaveValue('92123456');

  await country.selectOption('GB');
  await expect(country).toHaveValue('GB');
  await expect(display).toContainText('+44');
  await expect(input).toHaveAttribute('maxlength', '11');
  await expect(input).toHaveAttribute('data-phone-allowed-lengths', '11');

  await country.selectOption('IT');
  await expect(country).toHaveValue('IT');
  await expect(display).toContainText('+39');
  await expect(input).toHaveAttribute('maxlength', '10');
  await expect(input).toHaveAttribute('data-phone-allowed-lengths', '9,10');

  await country.selectOption('SA');
  await expect(country).toHaveValue('SA');
  await expect(display).toContainText('+966');
  await expect(input).toHaveAttribute('maxlength', '10');
  await expect(input).toHaveAttribute('data-phone-allowed-lengths', '10');
});
