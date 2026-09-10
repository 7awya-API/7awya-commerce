import process from "node:process";
import { GT_SUPABASE_URL } from "@/integrations/supabase/public-config";

// Server-side response hardening. Applied from the request middleware
// (src/start.ts) and the Nitro fetch boundary (src/server.ts) so every
// document, server-function, and fallback error response carries them.

function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

function isVercelPreview(): boolean {
  return process.env.VERCEL_ENV === "preview";
}

function supabaseOrigin(): string {
  try {
    return new URL(GT_SUPABASE_URL).origin;
  } catch {
    return "";
  }
}

function buildContentSecurityPolicy(): string {
  const connectSrc = ["'self'", "https://*.supabase.co", "wss://*.supabase.co", supabaseOrigin()]
    .filter(Boolean)
    .join(" ");

  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https:",
    `connect-src ${connectSrc}`,
    "frame-ancestors 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
  ].join("; ");
}

export function applySecurityHeaders<T extends { headers: Headers }>(
  response: T,
  requestId?: string,
): T {
  try {
    const headers = response.headers;
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("Permissions-Policy", "camera=(), microphone=(), geolocation=(self)");
    if (requestId) headers.set("X-Request-Id", requestId);

    if (isVercelPreview()) {
      headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");
      headers.set("Cache-Control", "no-store");
      headers.set("CDN-Cache-Control", "no-store");
      headers.set("Vercel-CDN-Cache-Control", "no-store");
    }

    if (isProduction()) {
      headers.set("Content-Security-Policy", buildContentSecurityPolicy());
      headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
      headers.set("X-Frame-Options", "SAMEORIGIN");
    }
  } catch {
    // Security headers must not break response delivery.
  }
  return response;
}
