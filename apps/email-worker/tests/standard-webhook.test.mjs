import assert from 'node:assert/strict';
import test from 'node:test';
import { verifyStandardWebhook } from '../src/security.ts';

async function signedRequest({
  body,
  secretBytes,
  timestamp = Math.floor(Date.now() / 1000),
  id = 'msg_test_123',
}) {
  const key = await crypto.subtle.importKey(
    'raw',
    secretBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signed = new TextEncoder().encode(`${id}.${timestamp}.${body}`);
  const signature = Buffer.from(await crypto.subtle.sign('HMAC', key, signed)).toString('base64');
  return new Request('https://email.garhy.ai/v1/supabase/auth-email', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'webhook-id': id,
      'webhook-timestamp': String(timestamp),
      'webhook-signature': `v1,${signature}`,
    },
    body,
  });
}

const secretBytes = new Uint8Array(32).fill(7);
const secret = `v1,whsec_${Buffer.from(secretBytes).toString('base64')}`;
const body = JSON.stringify({
  user: { email: 'user@example.com' },
  email_data: { email_action_type: 'signup' },
});

test('accepts a valid Standard Webhooks signature', async () => {
  const request = await signedRequest({ body, secretBytes });
  assert.equal(await verifyStandardWebhook(request, body, secret), true);
});

test('rejects a forged signature', async () => {
  const request = new Request('https://email.garhy.ai/v1/supabase/auth-email', {
    method: 'POST',
    headers: {
      'webhook-id': 'msg_test_123',
      'webhook-timestamp': String(Math.floor(Date.now() / 1000)),
      'webhook-signature': 'v1,AAAA',
    },
    body,
  });
  assert.equal(await verifyStandardWebhook(request, body, secret), false);
});

test('rejects stale signed requests', async () => {
  const timestamp = Math.floor(Date.now() / 1000) - 301;
  const request = await signedRequest({ body, secretBytes, timestamp });
  assert.equal(await verifyStandardWebhook(request, body, secret), false);
});
