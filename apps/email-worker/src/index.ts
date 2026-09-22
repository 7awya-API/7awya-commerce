import { TEMPLATE_NAMES } from './email/templates.ts';
import { officialLogoUrl, renderEmail } from './email/renderer.ts';
import { isAuthorized, isEmail, verifyStandardWebhook } from './security.ts';
import { mapSupabaseAuthEmail } from './supabase-auth.ts';
import type { Env, SendRequest, SupabaseAuthHookPayload, TemplateName } from './types.ts';

const JSON_HEADERS = {
  'content-type': 'application/json',
  'cache-control': 'no-store',
  'x-content-type-options': 'nosniff',
};

function json(data: unknown, status = 200, extra: Record<string, string> = {}) {
  return new Response(JSON.stringify(data), { status, headers: { ...JSON_HEADERS, ...extra } });
}

function isTemplateName(value: unknown): value is TemplateName {
  return typeof value === 'string' && TEMPLATE_NAMES.includes(value as TemplateName);
}

async function readJson(request: Request, maxBytes = 64 * 1024): Promise<unknown> {
  const type = request.headers.get('content-type') ?? '';
  if (!type.toLowerCase().includes('application/json')) throw new Error('CONTENT_TYPE');
  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > maxBytes) throw new Error('BODY_TOO_LARGE');
  const raw = await request.text();
  if (new TextEncoder().encode(raw).byteLength > maxBytes) throw new Error('BODY_TOO_LARGE');
  return JSON.parse(raw);
}

function providerError(code: string) {
  const error = new Error(code) as Error & { code?: string };
  error.code = code;
  return error;
}

export function resendIdempotencyKey(requestId: string, template: TemplateName): string {
  return `garhy-${template}-${requestId}`
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .slice(0, 256);
}

async function sendViaResend(
  env: Env,
  to: string,
  subject: string,
  html: string,
  text: string,
  idempotencyKey: string,
) {
  if (!env.RESEND_API_KEY) throw providerError('RESEND_API_KEY_UNCONFIGURED');
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  let response: Response;
  try {
    response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        'content-type': 'application/json',
        'idempotency-key': idempotencyKey,
      },
      body: JSON.stringify({
        from: `${env.FROM_NAME} <${env.FROM_EMAIL}>`,
        to: [to],
        reply_to: env.REPLY_TO_EMAIL,
        subject,
        html,
        text,
      }),
      signal: controller.signal,
    });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      throw providerError('RESEND_TIMEOUT');
    }
    throw providerError('RESEND_NETWORK_ERROR');
  } finally {
    clearTimeout(timeout);
  }
  const payload = (await response.json().catch(() => ({}))) as { id?: string; message?: string; name?: string };
  if (!response.ok || !payload.id) {
    if (response.status === 429) throw providerError('E_RATE_LIMIT_EXCEEDED');
    if (response.status === 401) throw providerError('RESEND_API_KEY_INVALID');
    if (response.status === 403 || response.status === 422) throw providerError('E_SENDER_NOT_VERIFIED');
    if (response.status >= 400 && response.status < 500) {
      throw providerError('RESEND_REQUEST_REJECTED');
    }
    if (response.status >= 500) throw providerError('RESEND_PROVIDER_UNAVAILABLE');
    throw providerError('RESEND_INVALID_RESPONSE');
  }
  return { messageId: payload.id };
}

async function sendViaCloudflare(
  env: Env,
  to: string,
  subject: string,
  html: string,
  text: string,
) {
  if (!env.EMAIL) throw providerError('EMAIL_TRANSPORT_UNCONFIGURED');
  return env.EMAIL.send({
    to,
    from: { email: env.FROM_EMAIL, name: env.FROM_NAME },
    replyTo: { email: env.REPLY_TO_EMAIL, name: env.FROM_NAME },
    subject,
    html,
    text,
  });
}

function canUseCloudflareFallback(error: unknown): boolean {
  const code = (error as Error & { code?: string })?.code;
  return [
    'RESEND_API_KEY_UNCONFIGURED',
    'RESEND_API_KEY_INVALID',
    'E_SENDER_NOT_VERIFIED',
    'E_RATE_LIMIT_EXCEEDED',
    'RESEND_REQUEST_REJECTED',
  ].includes(code ?? '');
}

async function sendTemplate(env: Env, to: string, template: TemplateName, data: Record<string, unknown>, requestId: string, source: 'api' | 'supabase-auth') {
  if (env.ENVIRONMENT === 'production' && !officialLogoUrl(env)) throw providerError('BRAND_LOGO_UNCONFIGURED');
  const rendered = renderEmail(template, data, env, false);
  const preferredTransport = (
    env.EMAIL_TRANSPORT ?? (env.RESEND_API_KEY ? 'resend' : 'cloudflare')
  ).toLowerCase();
  let transport = preferredTransport;
  let result;
  if (preferredTransport === 'resend') {
    try {
      result = await sendViaResend(
        env,
        to,
        rendered.subject,
        rendered.html,
        rendered.text,
        resendIdempotencyKey(requestId, template),
      );
    } catch (error) {
      if (!env.EMAIL || !canUseCloudflareFallback(error)) throw error;
      const code = (error as Error & { code?: string })?.code ?? 'RESEND_SEND_FAILED';
      console.warn(
        JSON.stringify({
          event: 'email.transport_fallback',
          requestId,
          source,
          template,
          from: 'resend',
          to: 'cloudflare',
          code,
        }),
      );
      result = await sendViaCloudflare(
        env,
        to,
        rendered.subject,
        rendered.html,
        rendered.text,
      );
      transport = 'cloudflare';
    }
  } else if (preferredTransport === 'cloudflare') {
    result = await sendViaCloudflare(
      env,
      to,
      rendered.subject,
      rendered.html,
      rendered.text,
    );
  } else {
    throw providerError('EMAIL_TRANSPORT_UNCONFIGURED');
  }

  console.log(JSON.stringify({ event: 'email.sent', requestId, source, template, transport, messageId: result.messageId }));
  return result;
}

function providerErrorStatus(error: unknown): number {
  const code = (error as Error & { code?: string })?.code;
  if (code === 'E_RATE_LIMIT_EXCEEDED') return 429;
  if (code === 'E_SENDER_NOT_VERIFIED') return 400;
  return 502;
}

async function handleSend(request: Request, env: Env): Promise<Response> {
  let raw: unknown;
  try { raw = await readJson(request); }
  catch (error) {
    const code = error instanceof Error ? error.message : 'INVALID_JSON';
    return json({ ok: false, error: code }, code === 'BODY_TOO_LARGE' ? 413 : 400);
  }
  if (!raw || typeof raw !== 'object') return json({ ok: false, error: 'INVALID_BODY' }, 400);
  const body = raw as Partial<SendRequest>;
  if (!isEmail(body.to)) return json({ ok: false, error: 'INVALID_RECIPIENT' }, 400);
  if (!isTemplateName(body.template)) return json({ ok: false, error: 'INVALID_TEMPLATE' }, 400);
  const data = body.data && typeof body.data === 'object' && !Array.isArray(body.data) ? body.data as Record<string, unknown> : {};
  const requestId = crypto.randomUUID();
  try {
    const result = await sendTemplate(env, body.to, body.template, data, requestId, 'api');
    return json({ ok: true, requestId, messageId: result.messageId, template: body.template }, 202, { 'x-garhy-request-id': requestId });
  } catch (error) {
    const code = (error as Error & { code?: string })?.code ?? 'EMAIL_SEND_FAILED';
    console.error(JSON.stringify({ event: 'email.failed', requestId, source: 'api', template: body.template, code }));
    return json({ ok: false, requestId, error: code }, providerErrorStatus(error), { 'x-garhy-request-id': requestId });
  }
}

async function handleRender(request: Request, env: Env): Promise<Response> {
  let raw: unknown;
  try { raw = await readJson(request); }
  catch (error) {
    const code = error instanceof Error ? error.message : 'INVALID_JSON';
    return json({ ok: false, error: code }, code === 'BODY_TOO_LARGE' ? 413 : 400);
  }
  if (!raw || typeof raw !== 'object') return json({ ok: false, error: 'INVALID_BODY' }, 400);
  const body = raw as { template?: unknown; data?: unknown };
  if (!isTemplateName(body.template)) return json({ ok: false, error: 'INVALID_TEMPLATE' }, 400);
  const data = body.data && typeof body.data === 'object' && !Array.isArray(body.data) ? body.data as Record<string, unknown> : {};
  const rendered = renderEmail(body.template, data, env, true);
  return json({ ok: true, template: body.template, ...rendered });
}

async function handleSupabaseAuthEmail(request: Request, env: Env): Promise<Response> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!contentType.toLowerCase().includes('application/json')) return json({ error: { http_code: 400, message: 'INVALID_CONTENT_TYPE' } }, 400);
  const contentLength = Number(request.headers.get('content-length') ?? '0');
  if (Number.isFinite(contentLength) && contentLength > 24 * 1024) return json({ error: { http_code: 413, message: 'BODY_TOO_LARGE' } }, 413);
  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > 24 * 1024) return json({ error: { http_code: 413, message: 'BODY_TOO_LARGE' } }, 413);
  if (!(await verifyStandardWebhook(request, rawBody, env.SUPABASE_HOOK_SECRETS ?? ''))) return json({ error: { http_code: 401, message: 'INVALID_WEBHOOK_SIGNATURE' } }, 401);
  let payload: SupabaseAuthHookPayload;
  try { payload = JSON.parse(rawBody) as SupabaseAuthHookPayload; }
  catch { return json({ error: { http_code: 400, message: 'INVALID_JSON' } }, 400); }
  const mapped = mapSupabaseAuthEmail(env, payload);
  if (!mapped) return json({ error: { http_code: 422, message: 'UNSUPPORTED_AUTH_EMAIL_ACTION' } }, 422);
  const requestId = request.headers.get('webhook-id') ?? crypto.randomUUID();
  try {
    await sendTemplate(env, mapped.to, mapped.template, mapped.data, requestId, 'supabase-auth');
    return new Response(null, { status: 204 });
  } catch (error) {
    const code = (error as Error & { code?: string })?.code ?? 'EMAIL_SEND_FAILED';
    console.error(JSON.stringify({ event: 'email.failed', requestId, source: 'supabase-auth', template: mapped.template, code }));
    const status = code === 'E_RATE_LIMIT_EXCEEDED' ? 429 : 503;
    return json({ error: { http_code: status, message: code } }, status, status === 429 || status === 503 ? { 'retry-after': '2' } : {});
  }
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (request.method === 'GET' && url.pathname === '/health') return json({ ok: true, service: 'garhy-email' });
    if (request.method === 'POST' && url.pathname === '/v1/supabase/auth-email') return handleSupabaseAuthEmail(request, env);
    if (!(await isAuthorized(request, env.API_SECRET))) return json({ ok: false, error: 'UNAUTHORIZED' }, 401, { 'www-authenticate': 'Bearer' });
    if (request.method === 'GET' && url.pathname === '/v1/templates') return json({ ok: true, templates: TEMPLATE_NAMES });
    if (request.method === 'POST' && url.pathname === '/v1/email/render') return handleRender(request, env);
    if (request.method === 'POST' && url.pathname === '/v1/email/send') return handleSend(request, env);
    return json({ ok: false, error: 'NOT_FOUND' }, 404);
  },
};
