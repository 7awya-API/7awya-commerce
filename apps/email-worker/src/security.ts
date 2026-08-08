const encoder = new TextEncoder();

export async function secureEquals(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([
    crypto.subtle.digest('SHA-256', encoder.encode(a)),
    crypto.subtle.digest('SHA-256', encoder.encode(b)),
  ]);

  const aa = new Uint8Array(ha);
  const bb = new Uint8Array(hb);
  let diff = aa.length ^ bb.length;
  for (let i = 0; i < aa.length; i++) diff |= aa[i]! ^ bb[i]!;
  return diff === 0;
}

export async function isAuthorized(request: Request, secret: string): Promise<boolean> {
  if (!secret || secret.length < 24) return false;
  const auth = request.headers.get('authorization') ?? '';
  if (!auth.startsWith('Bearer ')) return false;
  return secureEquals(auth.slice(7), secret);
}

export function isEmail(value: unknown): value is string {
  if (typeof value !== 'string' || value.length > 254) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export function escapeHtml(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function safeHttpsUrl(value: unknown, fallback = 'https://garhy.ai'): string {
  if (typeof value !== 'string') return fallback;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.toString() : fallback;
  } catch {
    return fallback;
  }
}

export function cleanSingleLine(value: unknown, fallback = ''): string {
  return String(value ?? fallback)
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, 500);
}

function decodeBase64(value: string): Uint8Array | null {
  try {
    const binary = atob(value);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  } catch {
    return null;
  }
}

function bytesToBase64(value: ArrayBuffer): string {
  const bytes = new Uint8Array(value);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function normalizeWebhookSecrets(raw: string): Uint8Array[] {
  return raw
    .split('|')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => (entry.startsWith('v1,') ? entry.slice(3) : entry))
    .map((entry) => (entry.startsWith('whsec_') ? entry.slice(6) : entry))
    .map(decodeBase64)
    .filter((value): value is Uint8Array => value !== null && value.byteLength >= 24);
}

/**
 * Verify a Supabase HTTP Auth Hook using the Standard Webhooks v1 scheme.
 * The raw body is signed as `${id}.${timestamp}.${body}` with HMAC-SHA256.
 */
export async function verifyStandardWebhook(
  request: Request,
  rawBody: string,
  secretConfig: string,
  toleranceSeconds = 300,
): Promise<boolean> {
  const id = request.headers.get('webhook-id') ?? '';
  const timestampRaw = request.headers.get('webhook-timestamp') ?? '';
  const signatureHeader = request.headers.get('webhook-signature') ?? '';

  if (!id || id.length > 128 || id.includes('.')) return false;
  if (!/^\d{10,13}$/.test(timestampRaw)) return false;

  const timestamp = Number(timestampRaw);
  if (!Number.isSafeInteger(timestamp)) return false;
  const nowSeconds = Math.floor(Date.now() / 1000);
  if (Math.abs(nowSeconds - timestamp) > toleranceSeconds) return false;

  const signatures = signatureHeader
    .split(/\s+/)
    .filter((entry) => entry.startsWith('v1,'))
    .map((entry) => entry.slice(3));
  if (!signatures.length) return false;

  const secrets = normalizeWebhookSecrets(secretConfig);
  if (!secrets.length) return false;

  const signed = encoder.encode(`${id}.${timestampRaw}.${rawBody}`);
  for (const secret of secrets) {
    // Make an explicitly ArrayBuffer-backed copy for WebCrypto. This preserves
    // the exact key bytes while satisfying stricter BufferSource typing in
    // current TypeScript/WebWorker libraries.
    const keyMaterial = new Uint8Array(secret.byteLength);
    keyMaterial.set(secret);
    const key = await crypto.subtle.importKey(
      'raw',
      keyMaterial.buffer,
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign'],
    );
    const expected = bytesToBase64(await crypto.subtle.sign('HMAC', key, signed));
    for (const candidate of signatures) {
      if (await secureEquals(expected, candidate)) return true;
    }
  }

  return false;
}

export function trustedHttpsRedirect(
  value: unknown,
  allowedOrigins: string,
  fallback = 'https://garhy.ai',
): string {
  const allowed = new Set(
    allowedOrigins
      .split(',')
      .map((entry) => entry.trim())
      .filter(Boolean)
      .map((entry) => {
        try {
          const parsed = new URL(entry);
          return parsed.protocol === 'https:' ? parsed.origin : '';
        } catch {
          return '';
        }
      })
      .filter(Boolean),
  );

  try {
    if (typeof value !== 'string') return fallback;
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' || !allowed.has(parsed.origin)) return fallback;
    return parsed.toString();
  } catch {
    return fallback;
  }
}
