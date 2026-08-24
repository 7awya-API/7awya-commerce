import assert from 'node:assert/strict';
import test from 'node:test';
import { renderEmail } from '../src/email/renderer.ts';
import { escapeHtml, safeHttpsUrl, trustedHttpsRedirect } from '../src/security.ts';
import { mapSupabaseAuthEmail } from '../src/supabase-auth.ts';

const authEnv = {
  SUPABASE_URL: 'https://mtbnoqqfhpplpgzzgnth.supabase.co',
  AUTH_REDIRECT_ORIGINS: 'https://garhy.ai',
};

test('escapes untrusted dynamic HTML', () => {
  assert.equal(escapeHtml('<img src=x onerror=alert(1)>'), '&lt;img src=x onerror=alert(1)&gt;');
  const rendered = renderEmail(
    'welcome',
    { name: '<script>alert(1)</script>', dashboardUrl: 'https://garhy.ai/account' },
    { BRAND_DOMAIN: 'garhy.ai', BRAND_LOGO_URL: '', FROM_EMAIL: 'hello@garhy.ai' },
  );
  assert.equal(rendered.html.includes('<script>alert(1)</script>'), false);
  assert.equal(rendered.html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'), true);
});

test('rejects unsafe CTA schemes', () => {
  assert.equal(safeHttpsUrl('javascript:alert(1)', 'https://garhy.ai'), 'https://garhy.ai');
  assert.equal(safeHttpsUrl('data:text/html,test', 'https://garhy.ai'), 'https://garhy.ai');
  assert.equal(safeHttpsUrl('http://garhy.ai', 'https://garhy.ai'), 'https://garhy.ai');
  assert.equal(
    safeHttpsUrl('https://garhy.ai/account', 'https://garhy.ai'),
    'https://garhy.ai/account',
  );
});

test('allows only exact approved HTTPS redirect origins', () => {
  assert.equal(
    trustedHttpsRedirect('https://garhy.ai/account?ok=1', 'https://garhy.ai'),
    'https://garhy.ai/account?ok=1',
  );
  assert.equal(
    trustedHttpsRedirect('https://garhy.ai.evil.example/phish', 'https://garhy.ai'),
    'https://garhy.ai',
  );
  assert.equal(
    trustedHttpsRedirect('http://garhy.ai/account', 'https://garhy.ai'),
    'https://garhy.ai',
  );
});

test('maps Supabase signup to the reviewed verification template', () => {
  const mapped = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com', user_metadata: { full_name: 'Ahmed' } },
    email_data: {
      email_action_type: 'signup',
      token_hash: 'safe-token-hash',
      redirect_to: 'https://garhy.ai/account',
    },
  });
  assert.equal(mapped?.template, 'email_verification');
  assert.equal(mapped?.to, 'user@example.com');
  const target = new URL(String(mapped?.data.verificationUrl));
  assert.equal(target.origin, 'https://mtbnoqqfhpplpgzzgnth.supabase.co');
  assert.equal(target.pathname, '/auth/v1/verify');
  assert.equal(target.searchParams.get('token'), 'safe-token-hash');
  assert.equal(target.searchParams.get('type'), 'signup');
  assert.equal(target.searchParams.get('redirect_to'), 'https://garhy.ai/account');
});

test('maps recovery, email sign-in OTP and reauthentication and rejects unsupported auth actions', () => {
  const recovery = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com' },
    email_data: {
      email_action_type: 'recovery',
      token_hash: 'recovery-hash',
      redirect_to: 'https://garhy.ai',
    },
  });
  assert.equal(recovery?.template, 'password_reset');

  const signInOtp = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com', user_metadata: { full_name: 'Ahmed' } },
    email_data: { email_action_type: 'magiclink', token: '654321' },
  });
  assert.equal(signInOtp?.template, 'otp');
  assert.equal(signInOtp?.data.code, '654321');

  const otp = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com' },
    email_data: { email_action_type: 'reauthentication', token: '123456' },
  });
  assert.equal(otp?.template, 'otp');
  assert.equal(otp?.data.code, '123456');

  const malformedOtp = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com' },
    email_data: { email_action_type: 'reauthentication', token: '12345x' },
  });
  assert.equal(malformedOtp, null);

  const malformedSignInOtp = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com' },
    email_data: { email_action_type: 'magiclink', token: '65432x' },
  });
  assert.equal(malformedSignInOtp, null);

  const unsupported = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com' },
    email_data: { email_action_type: 'invite', token_hash: 'hash' },
  });
  assert.equal(unsupported, null);
});
