import { expect, test } from '@playwright/test';

test('selected phone country shows only flag and dial code while the menu keeps country names', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');

  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(3);
  await tabs.nth(2).click();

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

test('storefront market trigger shows only flag and currency symbol while the market list keeps names', async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.localStorage.setItem('rwgh.country.v1', JSON.stringify('SA'));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');

  const trigger = page.locator('[data-garhy-market-trigger]').first();
  const value = trigger.locator('[data-garhy-market-value]');
  await expect(trigger).toBeVisible();
  await expect(value).toHaveText('ر.س');

  const triggerText = (await trigger.innerText()).replace(/\s+/g, ' ').trim();
  expect(triggerText).not.toMatch(/Saudi Arabia|السعودية/);

  await trigger.click();
  const selector = page.locator('[data-garhy-market-selector]');
  await expect(selector).toBeVisible();

  const saMarket = selector.locator('[data-market-code="SA"]');
  await expect(saMarket).toHaveCount(1);
  expect((await saMarket.innerText()).replace(/\s+/g, ' ')).toMatch(/Saudi Arabia|السعودية/);
});
