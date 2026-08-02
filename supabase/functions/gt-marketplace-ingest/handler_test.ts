import {
  createWebhookHandler,
  MAX_BODY_BYTES,
  type RuntimeDependencies,
} from './handler.ts';

const FIXED_NOW_MS = 1_785_687_200_000;
const FIXED_TIMESTAMP = '1785687200';
const WEBHOOK_SECRET = 'test-webhook-secret-that-is-at-least-32-bytes';
const REQUEST_ID = '00000000-0000-4000-8000-000000000001';

function assertEquals<T>(actual: T, expected: T, message: string): void {
  if (!Object.is(actual, expected)) {
    throw new Error(`${message}: expected ${String(expected)}, received ${String(actual)}`);
  }
}

async function responseBody(response: Response): Promise<Record<string, unknown>> {
  return (await response.json()) as Record<string, unknown>;
}

async function signBody(body: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(WEBHOOK_SECRET),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const signature = new Uint8Array(
    await crypto.subtle.sign(
      'HMAC',
      key,
      new TextEncoder().encode(`${FIXED_TIMESTAMP}.${body}`),
    ),
  );

  return Array.from(signature, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function dependencies(
  rpcResult: {
    data: unknown;
    error: { code: string; message: string } | null;
  } = { data: '00000000-0000-4000-8000-000000000002', error: null },
  onRpc?: (name: string, parameters: Record<string, unknown>) => void,
): RuntimeDependencies {
  const client = {
    rpc: (name: string, parameters: Record<string, unknown>) => {
      onRpc?.(name, parameters);
      return Promise.resolve(rpcResult);
    },
  };

  return {
    env: (name: string): string | undefined => {
      if (name === 'GT_MARKETPLACE_WEBHOOK_SECRET') {
        return WEBHOOK_SECRET;
      }
      if (name === 'SUPABASE_URL') {
        return 'https://example.supabase.co';
      }
      if (name === 'SUPABASE_SERVICE_ROLE_KEY') {
        return 'service-role-key-used-only-by-this-unit-test';
      }
      return undefined;
    },
    now: (): number => FIXED_NOW_MS,
    randomUUID: (): string => REQUEST_ID,
    createClient: (() => client) as unknown as RuntimeDependencies['createClient'],
  };
}

async function signedRequest(
  body: string,
  extraHeaders: Record<string, string> = {},
): Promise<Request> {
  return new Request('https://example.test/gt-marketplace-ingest', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-gt-timestamp': FIXED_TIMESTAMP,
      'x-gt-idempotency-key': 'order-20260802-0001',
      'x-gt-signature': await signBody(body),
      ...extraHeaders,
    },
    body,
  });
}

Deno.test('rejects non-POST requests before reading secrets', async () => {
  const response = await createWebhookHandler(dependencies())(
    new Request('https://example.test/gt-marketplace-ingest'),
  );

  assertEquals(response.status, 405, 'status');
  assertEquals((await responseBody(response)).error, 'method_not_allowed', 'error');
  assertEquals(response.headers.get('cache-control'), 'no-store', 'cache policy');
});

Deno.test('requires the exact application/json media type', async () => {
  const response = await createWebhookHandler(dependencies())(
    new Request('https://example.test/gt-marketplace-ingest', {
      method: 'POST',
      headers: { 'content-type': 'text/application/json' },
      body: '{}',
    }),
  );

  assertEquals(response.status, 415, 'status');
  assertEquals(
    (await responseBody(response)).error,
    'application_json_required',
    'error',
  );
});

Deno.test('rejects a streamed payload above the hard byte limit', async () => {
  const response = await createWebhookHandler(dependencies())(
    new Request('https://example.test/gt-marketplace-ingest', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-gt-timestamp': FIXED_TIMESTAMP,
        'x-gt-idempotency-key': 'order-20260802-0001',
        'x-gt-signature': '0'.repeat(64),
      },
      body: 'x'.repeat(MAX_BODY_BYTES + 1),
    }),
  );

  assertEquals(response.status, 413, 'status');
  assertEquals((await responseBody(response)).error, 'payload_too_large', 'error');
});

Deno.test('rejects an invalid HMAC signature', async () => {
  const response = await createWebhookHandler(dependencies())(
    new Request('https://example.test/gt-marketplace-ingest', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-gt-timestamp': FIXED_TIMESTAMP,
        'x-gt-idempotency-key': 'order-20260802-0001',
        'x-gt-signature': '0'.repeat(64),
      },
      body: '{}',
    }),
  );

  assertEquals(response.status, 401, 'status');
  assertEquals((await responseBody(response)).error, 'invalid_signature', 'error');
});

Deno.test('rejects signed malformed JSON', async () => {
  const request = await signedRequest('{');
  const response = await createWebhookHandler(dependencies())(request);

  assertEquals(response.status, 400, 'status');
  assertEquals((await responseBody(response)).error, 'invalid_json', 'error');
});

Deno.test('rejects a non-object payload instead of silently replacing it', async () => {
  const request = await signedRequest(
    JSON.stringify({ event_type: 'order.updated', payload: ['unexpected'] }),
  );
  const response = await createWebhookHandler(dependencies())(request);

  assertEquals(response.status, 400, 'status');
  assertEquals((await responseBody(response)).error, 'invalid_payload', 'error');
});

Deno.test('accepts a valid signed event and forwards normalized parameters', async () => {
  let rpcName = '';
  let rpcParameters: Record<string, unknown> = {};
  const body = JSON.stringify({
    event_type: 'order.updated',
    entity_type: 'order',
    entity_id: '1001',
    occurred_at: '2026-08-02T15:30:00Z',
    payload: { status: 'processing' },
  });
  const request = await signedRequest(body);
  const response = await createWebhookHandler(
    dependencies(undefined, (name, parameters) => {
      rpcName = name;
      rpcParameters = parameters;
    }),
  )(request);

  assertEquals(response.status, 202, 'status');
  assertEquals((await responseBody(response)).accepted, true, 'accepted');
  assertEquals(rpcName, 'gt_marketplace_ingest_webhook', 'RPC name');
  assertEquals(rpcParameters.p_project_key, 'gt-marketplace', 'project key');
  assertEquals(rpcParameters.p_signature_verified, true, 'signature flag');
});

Deno.test('maps database idempotency misuse to HTTP 409', async () => {
  const body = JSON.stringify({ event_type: 'order.updated', payload: {} });
  const request = await signedRequest(body);
  const response = await createWebhookHandler(
    dependencies({
      data: null,
      error: {
        code: 'P0001',
        message: 'idempotency key reuse with different event data',
      },
    }),
  )(request);

  assertEquals(response.status, 409, 'status');
  assertEquals((await responseBody(response)).error, 'idempotency_conflict', 'error');
});
