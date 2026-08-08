import assert from 'node:assert/strict';
import test from 'node:test';
import worker from '../src/index.ts';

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
      SUPABASE_URL: 'https://mtbnoqqfhpplpgzzgnth.supabase.co',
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
