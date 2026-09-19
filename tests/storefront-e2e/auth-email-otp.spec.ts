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

  await page.goto('/otp');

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

test('auth exposes password login and email-only registration without phone requirements', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto('/auth');

  const tabs = page.getByRole('tab');
  await expect(tabs).toHaveCount(2);
  await expect(page.getByRole('tab', { name: /Phone|الهاتف/ })).toHaveCount(0);
  await expect(page.locator('[data-email-otp-form]')).toHaveCount(0);

  await page.getByRole('tab', { name: /Register|تسجيل جديد/ }).click();
  const registration = page.locator('[data-registration-form]');
  await expect(registration).toBeVisible();
  await expect(registration.locator('input[name="full_name"]')).toBeVisible();
  await expect(registration.locator('input[name="email"]')).toHaveAttribute('type', 'email');
  await expect(registration.locator('input[name="password"]')).toHaveAttribute('minlength', '8');
  await expect(registration.locator('input[type="tel"]')).toHaveCount(0);
  await expect(page.locator('#desktop-r-phone-country')).toHaveCount(0);
});
