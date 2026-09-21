import assert from 'node:assert/strict';
import test from 'node:test';
import { renderEmail } from '../src/email/renderer.ts';
import { escapeHtml, safeHttpsUrl, trustedHttpsRedirect } from '../src/security.ts';
import { mapSupabaseAuthEmail } from '../src/supabase-auth.ts';

const authEnv = {
  SUPABASE_URL: 'https://zuvcvsrmrhgybgwkuvfo.supabase.co',
  AUTH_REDIRECT_ORIGINS: 'https://store.garhy.tech,https://garhy.ai',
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

test('maps Supabase signup to the reviewed six-digit OTP template', () => {
  const mapped = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com', user_metadata: { full_name: 'Ahmed' } },
    email_data: {
      email_action_type: 'signup',
      token: '123456',
      token_hash: 'safe-token-hash',
      redirect_to: 'https://garhy.ai/account',
    },
  });
  assert.equal(mapped?.template, 'otp');
  assert.equal(mapped?.to, 'user@example.com');
  assert.equal(mapped?.data.name, 'Ahmed');
  assert.equal(mapped?.data.code, '123456');
});

test('maps recovery and reauthentication and rejects unsupported auth actions', () => {
  const recovery = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com' },
    email_data: {
      email_action_type: 'recovery',
      token_hash: 'recovery-hash',
      redirect_to: 'https://garhy.ai',
    },
  });
  assert.equal(recovery?.template, 'password_reset');
  assert.match(recovery?.data.resetUrl, /redirect_to=https%3A%2F%2Fgarhy\.ai/);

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

  const unsupported = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com' },
    email_data: { email_action_type: 'invite', token_hash: 'hash' },
  });
  assert.equal(unsupported, null);
});

test('renders a branded, accessible and mobile-ready one-time code email', () => {
  const rendered = renderEmail(
    'otp',
    { name: 'Ahmed', code: '123456', expiresMinutes: '10' },
    {
      BRAND_DOMAIN: 'garhy.ai',
      BRAND_LOGO_URL: 'https://store.garhy.tech/assets/garhy-brand-emblem-v2.webp',
      FROM_EMAIL: 'hello@garhy.ai',
    },
  );

  assert.match(rendered.subject, /GARHY Store/);
  assert.match(rendered.html, /<title>[^<]*GARHY Store[^<]*<\/title>/);
  assert.match(rendered.html, /<body lang="ar" dir="rtl"/);
  assert.match(rendered.html, /<table lang="ar" dir="rtl" role="presentation"/);
  assert.match(rendered.html, /ONE-TIME SECURITY CODE/);
  assert.match(rendered.html, /font-size:38px/);
  assert.match(rendered.html, /font-family:'Courier New',Courier,monospace/);
  assert.match(rendered.html, />123456<\/td>/);
  assert.match(rendered.html, /ينتهي الرمز خلال 10 دقائق/);
  assert.match(rendered.text, /Secure one-time code: 123456/);
});

test('keeps storefront password recovery on the official production domain', () => {
  const recovery = mapSupabaseAuthEmail(authEnv, {
    user: { email: 'user@example.com' },
    email_data: {
      email_action_type: 'recovery',
      token_hash: 'recovery-hash',
      redirect_to: 'https://store.garhy.tech/reset-password',
    },
  });
  assert.match(
    recovery?.data.resetUrl,
    /redirect_to=https%3A%2F%2Fstore\.garhy\.tech%2Freset-password/,
  );
});
