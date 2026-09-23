import assert from 'node:assert/strict';
import test from 'node:test';
import { MIMEType } from 'node:util';
import worker, { resendIdempotencyKey } from '../src/index.ts';

function baseEnv(overrides = {}) {
  const sent = [];
  return {
    sent,
    env: {
      EMAIL: {
        async send(message) {
          sent.push(message);
          return { messageId: 'msg_test_1' };
        },
      },
      API_SECRET: 'a'.repeat(32),
      SUPABASE_HOOK_SECRETS: '',
      SUPABASE_URL: 'https://zuvcvsrmrhgybgwkuvfo.supabase.co',
      AUTH_REDIRECT_ORIGINS: 'https://garhy.ai',
      FROM_EMAIL: 'hello@garhy.ai',
      FROM_NAME: 'GARHY TECH',
      REPLY_TO_EMAIL: 'hello@garhy.ai',
      BRAND_DOMAIN: 'garhy.ai',
      BRAND_LOGO_URL: '',
      ENVIRONMENT: 'development',
      ...overrides,
    },
  };
}

async function jsonBody(response) {
  return JSON.parse(await response.text());
}

test('public health is minimal and does not disclose configuration', async () => {
  const { env } = baseEnv();
  const response = await worker.fetch(new Request('https://worker.example/health'), env);
  assert.equal(response.status, 200);
  assert.deepEqual(await jsonBody(response), { ok: true, service: 'garhy-email' });
});

test('rejects unauthenticated internal send requests', async () => {
  const { env, sent } = baseEnv();
  const response = await worker.fetch(
    new Request('https://worker.example/v1/email/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ to: 'user@example.com', template: 'welcome', data: {} }),
    }),
    env,
  );
  assert.equal(response.status, 401);
  assert.equal(sent.length, 0);
});

test('rejects invalid recipients and unknown templates', async () => {
  const { env, sent } = baseEnv();
  const headers = {
    authorization: `Bearer ${env.API_SECRET}`,
    'content-type': 'application/json',
  };

  const badRecipient = await worker.fetch(
    new Request('https://worker.example/v1/email/send', {
      method: 'POST',
      headers,
      body: JSON.stringify({ to: 'not-an-email', template: 'welcome', data: {} }),
    }),
    env,
  );
  assert.equal(badRecipient.status, 400);
  assert.equal((await jsonBody(badRecipient)).error, 'INVALID_RECIPIENT');

  const badTemplate = await worker.fetch(
    new Request('https://worker.example/v1/email/send', {
      method: 'POST',
      headers,
      body: JSON.stringify({ to: 'user@example.com', template: 'raw_html', data: {} }),
    }),
    env,
  );
  assert.equal(badTemplate.status, 400);
  assert.equal((await jsonBody(badTemplate)).error, 'INVALID_TEMPLATE');
  assert.equal(sent.length, 0);
});

test('uses the fixed GARHY sender and structured template output', async () => {
  const { env, sent } = baseEnv();
  const response = await worker.fetch(
    new Request('https://worker.example/v1/email/send', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.API_SECRET}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        to: 'user@example.com',
        template: 'welcome',
        data: { name: 'Ahmed', dashboardUrl: 'https://garhy.ai/account' },
      }),
    }),
    env,
  );
  assert.equal(response.status, 202);
  assert.equal(sent.length, 1);
  assert.deepEqual(sent[0].from, { email: 'hello@garhy.ai', name: 'GARHY TECH' });
  assert.deepEqual(sent[0].replyTo, { email: 'hello@garhy.ai', name: 'GARHY TECH' });
  assert.equal(typeof sent[0].html, 'string');
  assert.equal(typeof sent[0].text, 'string');
});

test('Supabase auth hook sends once and returns documented 200 JSON success', async () => {
  const secretBytes = new Uint8Array(32).fill(7);
  const hookSecret = `v1,whsec_${Buffer.from(secretBytes).toString('base64')}`;
  const body = JSON.stringify({
    user: { email: 'user@example.com', user_metadata: {} },
    email_data: { email_action_type: 'signup', token: '123456' },
  });
  const id = 'msg_auth_200_test';
  const timestamp = Math.floor(Date.now() / 1000);
  const key = await crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signed = new TextEncoder().encode(`${id}.${timestamp}.${body}`);
  const signature = Buffer.from(await crypto.subtle.sign('HMAC', key, signed)).toString('base64');

  const { env, sent } = baseEnv({
    SUPABASE_HOOK_SECRETS: hookSecret,
    EMAIL_TRANSPORT: 'cloudflare',
  });
  const logs = [];
  const originalLog = console.log;
  console.log = (...args) => logs.push(args.join(' '));

  try {
    const response = await worker.fetch(
      new Request('https://worker.example/v1/supabase/auth-email', {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'webhook-id': id,
          'webhook-timestamp': String(timestamp),
          'webhook-signature': `v1,${signature}`,
        },
        body,
      }),
      env,
    );

    assert.equal(response.status, 200);
    const contentType = response.headers.get('content-type');
    assert.ok(contentType);
    assert.equal(new MIMEType(contentType).essence, 'application/json');
    assert.deepEqual(await jsonBody(response), {});
    assert.equal(sent.length, 1);
    assert.match(sent[0].subject, /GARHY Store/);

    const output = logs.join('\n');
    assert.doesNotMatch(output, /user@example\.com/);
    assert.doesNotMatch(output, /123456/);
    assert.equal(output.includes(hookSecret), false);
  } finally {
    console.log = originalLog;
  }
});

test('Supabase auth hook rejects a forged signature without sending', async () => {
  const body = JSON.stringify({
    user: { email: 'user@example.com', user_metadata: {} },
    email_data: { email_action_type: 'signup', token: '123456' },
  });
  const { env, sent } = baseEnv({
    SUPABASE_HOOK_SECRETS: `v1,whsec_${Buffer.from(new Uint8Array(32).fill(7)).toString('base64')}`,
    EMAIL_TRANSPORT: 'cloudflare',
  });

  const response = await worker.fetch(
    new Request('https://worker.example/v1/supabase/auth-email', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'webhook-id': 'msg_auth_forged',
        'webhook-timestamp': String(Math.floor(Date.now() / 1000)),
        'webhook-signature': 'v1,AAAA',
      },
      body,
    }),
    env,
  );

  assert.equal(response.status, 401);
  assert.equal(sent.length, 0);
  assert.deepEqual(await jsonBody(response), {
    error: { http_code: 401, message: 'INVALID_WEBHOOK_SIGNATURE' },
  });
});

test('production delivery fails closed when the exact official logo URL is absent', async () => {
  const { env, sent } = baseEnv({ ENVIRONMENT: 'production', BRAND_LOGO_URL: '' });
  const response = await worker.fetch(
    new Request('https://worker.example/v1/email/send', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.API_SECRET}`,
        'content-type': 'application/json',
      },
      body: JSON.stringify({ to: 'user@example.com', template: 'welcome', data: {} }),
    }),
    env,
  );
  assert.equal(response.status, 502);
  assert.equal((await jsonBody(response)).error, 'BRAND_LOGO_UNCONFIGURED');
  assert.equal(sent.length, 0);
});

test('derives stable Resend idempotency keys from the authenticated request identity', () => {
  const first = resendIdempotencyKey('msg_auth_123', 'otp');
  const retry = resendIdempotencyKey('msg_auth_123', 'otp');
  const another = resendIdempotencyKey('msg_auth_124', 'otp');
  assert.equal(first, retry);
  assert.notEqual(first, another);
  assert.match(first, /^garhy-otp-msg_auth_123$/);
});

test('falls back to the Cloudflare binding only after a definite Resend rejection', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ message: 'invalid key' }), {
      status: 401,
      headers: { 'content-type': 'application/json' },
    });

  try {
    const { env, sent } = baseEnv({
      RESEND_API_KEY: 'test-key',
      EMAIL_TRANSPORT: 'resend',
    });
    const response = await worker.fetch(
      new Request('https://worker.example/v1/email/send', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${env.API_SECRET}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          to: 'user@example.com',
          template: 'otp',
          data: { code: '123456' },
        }),
      }),
      env,
    );

    assert.equal(response.status, 202);
    assert.equal(sent.length, 1);
    assert.match(sent[0].subject, /GARHY Store/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('does not risk a duplicate fallback after an ambiguous Resend network failure', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () => {
    throw new TypeError('network failure');
  };

  try {
    const { env, sent } = baseEnv({
      RESEND_API_KEY: 'test-key',
      EMAIL_TRANSPORT: 'resend',
    });
    const response = await worker.fetch(
      new Request('https://worker.example/v1/email/send', {
        method: 'POST',
        headers: {
          authorization: `Bearer ${env.API_SECRET}`,
          'content-type': 'application/json',
        },
        body: JSON.stringify({
          to: 'user@example.com',
          template: 'otp',
          data: { code: '123456' },
        }),
      }),
      env,
    );

    assert.equal(response.status, 502);
    assert.equal(sent.length, 0);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
