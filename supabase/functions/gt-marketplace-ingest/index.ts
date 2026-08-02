import 'jsr:@supabase/functions-js/edge-runtime.d.ts';
import { createClient } from 'npm:@supabase/supabase-js@2.110.7';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const MAX_BODY_BYTES = 262_144;
const MAX_CLOCK_SKEW_SECONDS = 300;
const IDEMPOTENCY_KEY_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{7,199}$/;
const EVENT_TYPE_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,119}$/;

function jsonResponse(status: number, body: Record<string, unknown>, requestId: string): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'no-store',
      'content-security-policy': "default-src 'none'",
      'x-content-type-options': 'nosniff',
      'x-request-id': requestId,
    },
  });
}

function parseHex(value: string): Uint8Array | null {
  if (!/^[a-f0-9]{64}$/i.test(value)) {
    return null;
  }

  const bytes = new Uint8Array(32);
  for (let index = 0; index < value.length; index += 2) {
    bytes[index / 2] = Number.parseInt(value.slice(index, index + 2), 16);
  }

  return bytes;
}

async function readBodyWithLimit(request: Request): Promise<string | null> {
  if (!request.body) {
    return '';
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        break;
      }

      totalBytes += value.byteLength;
      if (totalBytes > MAX_BODY_BYTES) {
        await reader.cancel('payload_too_large');
        return null;
      }

      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }

  const bytes = new Uint8Array(totalBytes);
  let offset = 0;

  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return decoder.decode(bytes);
}

async function verifySignature(
  secret: string,
  timestamp: string,
  rawBody: string,
  signature: string,
): Promise<boolean> {
  const supplied = parseHex(signature.replace(/^sha256=/i, ''));
  if (!supplied) {
    return false;
  }

  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['verify'],
  );

  return crypto.subtle.verify('HMAC', key, supplied, encoder.encode(`${timestamp}.${rawBody}`));
}

Deno.serve(async (request: Request): Promise<Response> => {
  const requestId = crypto.randomUUID();

  if (request.method !== 'POST') {
    return jsonResponse(405, { error: 'method_not_allowed' }, requestId);
  }

  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) {
    return jsonResponse(415, { error: 'application_json_required' }, requestId);
  }

  const contentLengthHeader = request.headers.get('content-length');
  if (contentLengthHeader !== null) {
    const contentLength = Number(contentLengthHeader);

    if (!Number.isInteger(contentLength) || contentLength < 0) {
      return jsonResponse(400, { error: 'invalid_content_length' }, requestId);
    }

    if (contentLength > MAX_BODY_BYTES) {
      return jsonResponse(413, { error: 'payload_too_large' }, requestId);
    }
  }

  const webhookSecret = Deno.env.get('GT_MARKETPLACE_WEBHOOK_SECRET') ?? '';
  if (webhookSecret.length < 32) {
    return jsonResponse(503, { error: 'integration_not_configured' }, requestId);
  }

  const timestampHeader = request.headers.get('x-gt-timestamp') ?? '';
  const idempotencyKey = request.headers.get('x-gt-idempotency-key')?.trim() ?? '';
  const signatureHeader = request.headers.get('x-gt-signature') ?? '';
  const timestamp = Number(timestampHeader);
  const now = Math.floor(Date.now() / 1000);

  if (!Number.isInteger(timestamp) || Math.abs(now - timestamp) > MAX_CLOCK_SKEW_SECONDS) {
    return jsonResponse(401, { error: 'invalid_or_expired_timestamp' }, requestId);
  }

  if (!IDEMPOTENCY_KEY_PATTERN.test(idempotencyKey)) {
    return jsonResponse(400, { error: 'invalid_idempotency_key' }, requestId);
  }

  const rawBody = await readBodyWithLimit(request);
  if (rawBody === null) {
    return jsonResponse(413, { error: 'payload_too_large' }, requestId);
  }

  if (!(await verifySignature(webhookSecret, timestampHeader, rawBody, signatureHeader))) {
    return jsonResponse(401, { error: 'invalid_signature' }, requestId);
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(rawBody);
    if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') {
      return jsonResponse(400, { error: 'json_object_required' }, requestId);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonResponse(400, { error: 'invalid_json' }, requestId);
  }

  const eventType = typeof body.event_type === 'string' ? body.event_type.trim() : '';
  const entityType = typeof body.entity_type === 'string' ? body.entity_type.trim() : null;
  const entityId = typeof body.entity_id === 'string' ? body.entity_id.trim() : null;
  const occurredAt = typeof body.occurred_at === 'string' ? body.occurred_at : null;
  const payload =
    body.payload && !Array.isArray(body.payload) && typeof body.payload === 'object'
      ? (body.payload as Record<string, unknown>)
      : {};

  if (!EVENT_TYPE_PATTERN.test(eventType)) {
    return jsonResponse(400, { error: 'invalid_event_type' }, requestId);
  }

  if (entityType && !EVENT_TYPE_PATTERN.test(entityType)) {
    return jsonResponse(400, { error: 'invalid_entity_type' }, requestId);
  }

  if (entityId && entityId.length > 200) {
    return jsonResponse(400, { error: 'invalid_entity_id' }, requestId);
  }

  if (occurredAt) {
    const occurredAtMilliseconds = Date.parse(occurredAt);

    if (
      Number.isNaN(occurredAtMilliseconds) ||
      occurredAtMilliseconds > Date.now() + MAX_CLOCK_SKEW_SECONDS * 1000
    ) {
      return jsonResponse(400, { error: 'invalid_occurred_at' }, requestId);
    }
  }

  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceRoleKey) {
    return jsonResponse(503, { error: 'supabase_runtime_not_configured' }, requestId);
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { 'x-client-info': 'gt-marketplace-ingest/1.0' } },
  });

  const { data, error } = await supabase.rpc('gt_marketplace_ingest_webhook', {
    p_project_key: 'gt-marketplace',
    p_idempotency_key: idempotencyKey,
    p_event_type: eventType,
    p_entity_type: entityType,
    p_entity_id: entityId,
    p_occurred_at: occurredAt,
    p_payload: payload,
    p_signature_verified: true,
  });

  if (error) {
    const idempotencyConflict = error.message.includes(
      'idempotency key reuse with different event data',
    );

    console.error('GT Marketplace webhook ingestion failed', {
      requestId,
      code: error.code,
      category: idempotencyConflict ? 'idempotency_conflict' : 'database_error',
    });

    return jsonResponse(
      idempotencyConflict ? 409 : 500,
      { error: idempotencyConflict ? 'idempotency_conflict' : 'ingestion_failed' },
      requestId,
    );
  }

  return jsonResponse(202, { accepted: true, event_id: data }, requestId);
});
