import { expect, test } from '@playwright/test';

test('phone input enforces country-specific local digit limits', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');

  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(3);
  await tabs.nth(2).click();

  const country = page.locator('#r-phone-country');
  const input = page.locator('#r-phone');
  const display = page.locator('[data-phone-country-display]').last();

  await expect(country).toBeVisible();
  await expect(input).toBeVisible();

  await country.selectOption('EG');
  await expect(country).toHaveValue('EG');
  await expect(display).toContainText('+20');
  await expect(display).not.toContainText('مصر');
  await expect(input).toHaveAttribute('maxlength', '11');
  await expect(input).toHaveAttribute('data-phone-max-digits', '11');
  await expect(input).toHaveAttribute('data-phone-allowed-lengths', '11');
  await expect(input).toHaveAttribute('placeholder', 'XXXXXXXXXXX');

  await input.fill('0122334455667788');
  await expect(input).toHaveValue('01223344556');

  await country.selectOption('OM');
  await expect(country).toHaveValue('OM');
  await expect(display).toContainText('+968');
  await expect(display).not.toContainText('عُمان');
  await expect(input).toHaveAttribute('maxlength', '8');
  await expect(input).toHaveAttribute('data-phone-max-digits', '8');
  await expect(input).toHaveAttribute('data-phone-allowed-lengths', '8');
  await expect(input).toHaveAttribute('placeholder', 'XXXXXXXX');
  await expect(input).toHaveValue('01223344');

  await input.fill('921234567890');
  await expect(input).toHaveValue('92123456');

  await country.selectOption('DE');
  await expect(input).toHaveAttribute('maxlength', '12');
  await expect(input).toHaveAttribute('data-phone-allowed-lengths', '11,12');
  await expect(input).toHaveAttribute('placeholder', 'XXXXXXXXXXXX');
});
