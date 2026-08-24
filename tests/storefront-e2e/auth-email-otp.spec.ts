import { expect, test } from '@playwright/test';

test('email OTP UI supports mobile autofill, sanitized errors and no query-string token', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    window.sessionStorage.setItem(
      'gt.auth.email-otp.pending.v1',
      JSON.stringify({ email: 'controlled-test@example.com', resendAt: Date.now() + 60_000 }),
    );
  });

  let verificationPayload: Record<string, unknown> | null = null;
  await page.route('**/auth/v1/verify', async (route) => {
    const request = route.request();
    verificationPayload = request.postDataJSON() as Record<string, unknown>;
    await route.fulfill({
      status: 403,
      contentType: 'application/json',
      body: JSON.stringify({ code: 'otp_expired', msg: 'provider-sensitive-marker' }),
    });
  });

  await page.goto('/auth');
  await page.getByRole('button', { name: /تسجيل الدخول.*إنشاء حساب|Login.*Sign up/ }).click();

  const renderedIds = await page
    .locator('[id]')
    .evaluateAll((elements) => elements.map((element) => element.id).filter(Boolean));
  expect(new Set(renderedIds).size).toBe(renderedIds.length);

  const form = page.locator('[data-email-otp-form]:visible');
  await expect(form).toBeVisible();
  await expect(form).toHaveAttribute('data-otp-step', 'code');
  const otp = page.locator('#email-otp:visible');
  await expect(otp).toHaveAttribute('inputmode', 'numeric');
  await expect(otp).toHaveAttribute('autocomplete', 'one-time-code');
  await expect(otp).toHaveAttribute('maxlength', '6');
  await expect(page.locator('[data-otp-resend]:visible')).toBeDisabled();

  const requestPromise = page.waitForRequest('**/auth/v1/verify');
  await otp.fill('123456');
  await form.getByRole('button', { name: /تحقق|Verify/ }).click();
  const request = await requestPromise;
  await expect(form.getByRole('alert')).toContainText(/غير صحيح|incorrect or expired/i);
  await expect(page.getByText('provider-sensitive-marker')).toHaveCount(0);

  expect(request.url()).not.toContain('123456');
  expect(verificationPayload).toMatchObject({
    email: 'controlled-test@example.com',
    token: '123456',
    type: 'email',
  });
});

test('auth exposes separate login and registration paths without an unavailable SMS tab', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/auth');

  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(2);
  await expect(page.getByRole('tab', { name: /Phone|الهاتف/ })).toHaveCount(0);
  await expect(page.locator('[data-email-otp-form]')).toBeVisible();

  await page.getByRole('tab', { name: /Register|تسجيل جديد/ }).click();
  await expect(page.locator('#desktop-r-phone-country')).toBeAttached();
  await expect(page.locator('#desktop-r-password')).toHaveAttribute('minlength', '8');
  await expect(page.locator('[data-email-otp-form]')).toBeHidden();
});
