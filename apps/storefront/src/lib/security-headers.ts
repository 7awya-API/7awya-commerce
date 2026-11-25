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
    // TanStack Start streams inline hydration scripts; everything else is first-party.
    "script-src 'self' 'unsafe-inline'",
    "style-src 'self' 'unsafe-inline'",
    // Fonts are served from our own origin; no third-party font host is reachable.
    "font-src 'self'",
    "img-src 'self' data: blob: https:",
    "media-src 'self'",
    `connect-src ${connectSrc}`,
    "worker-src 'self' blob:",
    "manifest-src 'self'",
    "frame-src 'none'",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
}

const PERMISSIONS_POLICY = [
  "camera=()",
  "microphone=()",
  "geolocation=(self)",
  "payment=(self)",
  "usb=()",
  "serial=()",
  "bluetooth=()",
  "magnetometer=()",
  "gyroscope=()",
  "accelerometer=()",
  "browsing-topics=()",
].join(", ");

export function applySecurityHeaders<T extends { headers: Headers }>(
  response: T,
  requestId?: string,
): T {
  try {
    const headers = response.headers;
    headers.set("X-Content-Type-Options", "nosniff");
    headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
    headers.set("Permissions-Policy", PERMISSIONS_POLICY);
    headers.set("Cross-Origin-Opener-Policy", "same-origin-allow-popups");
    headers.set("X-DNS-Prefetch-Control", "off");
    headers.set("X-Permitted-Cross-Domain-Policies", "none");
    headers.delete("X-Powered-By");
    headers.delete("Server");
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
      headers.set("X-Frame-Options", "DENY");
    }
  } catch {
    // Security headers must not break response delivery.
  }
  return response;
}
