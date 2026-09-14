import { expect, test, type Page } from '@playwright/test';

async function openMobileRegistration(page: Page) {
  await page.getByRole('button', { name: /تسجيل الدخول \/ إنشاء حساب|Login \/ Sign up/ }).click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.getByRole('tab', { name: /Register|تسجيل جديد/ }).click();
}

test('mobile registration requires only full name, email and password', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/auth');
  await openMobileRegistration(page);

  const form = page.locator('[data-registration-form]:visible');
  await expect(form).toBeVisible();
  await expect(form.locator('input[name="full_name"]')).toHaveAttribute('required', '');
  await expect(form.locator('input[name="email"]')).toHaveAttribute('required', '');
  await expect(form.locator('input[name="password"]')).toHaveAttribute('required', '');
  await expect(form.locator('input[name="password"]')).toHaveAttribute('minlength', '8');
  await expect(form.locator('input[type="tel"]')).toHaveCount(0);
  await expect(form.locator('[data-phone-country-display]')).toHaveCount(0);
});

test('desktop registration contains no hidden or visible phone control', async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/auth');
  await page.getByRole('tab', { name: /Register|تسجيل جديد/ }).click();

  const form = page.locator('[data-registration-form]:visible');
  await expect(form).toBeVisible();
  await expect(form.locator('input[type="tel"]')).toHaveCount(0);
  await expect(form.locator('input[name*="phone" i]')).toHaveCount(0);
  await expect(form.locator('select[name*="phone" i]')).toHaveCount(0);
});
