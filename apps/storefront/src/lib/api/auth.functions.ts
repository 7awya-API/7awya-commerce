import process from "node:process";
import { createServerFn } from "@tanstack/react-start";
import { createClient } from "@supabase/supabase-js";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { requireAdmin } from "@/integrations/supabase/admin-guard";
import {
  GT_SUPABASE_PUBLISHABLE_KEY,
  GT_SUPABASE_URL,
} from "@/integrations/supabase/public-config";
import { authGuardRateLimit, authOtpRequestRateLimit } from "@/lib/rate-limit";

export type EmailOtpRequestResult =
  | { accepted: true; resendAfterSeconds: 60 }
  | { accepted: false; reason: "rate_limited" | "unavailable" };

/**
 * Request a real Supabase email OTP without exposing provider responses that
 * could enumerate registered addresses. This endpoint is sign-in only: unknown
 * addresses are never created implicitly, while their browser response remains
 * indistinguishable from a successful request.
 */
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const RESEND_ENDPOINT = "https://api.resend.com/emails";

function createAuthAdminClient() {
  const url = (process.env.SUPABASE_URL || GT_SUPABASE_URL).trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !serviceRoleKey) throw new Error("Auth admin client is not configured.");
  return createClient(url, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}

async function hasRegisteredEmail(
  admin: ReturnType<typeof createAuthAdminClient>,
  email: string,
): Promise<boolean> {
  for (let page = 1; page <= 20; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({ page, perPage: 1000 });
    if (error) throw new Error("Account lookup failed.");
    if (data.users.some((user) => user.email?.toLowerCase() === email)) return true;
    if (data.users.length < 1000) return false;
  }
  throw new Error("Account lookup exceeded its safe paging boundary.");
}

function getVerifiedSender(): string {
  const from = (process.env.GT_ORDER_EMAIL_FROM || "").trim();
  if (!from || /[\r\n]/.test(from)) throw new Error("Transactional sender is not configured.");
  const address = from.match(/<([^>]+)>/)?.[1]?.trim() || from;
  if (!EMAIL_PATTERN.test(address)) throw new Error("Transactional sender address is invalid.");
  const domain = address.split("@")[1]?.toLowerCase();
  if (domain !== "garhy.tech" && domain !== "garhy.ai") {
    throw new Error("Transactional sender domain is not approved.");
  }
  return from;
}

function escapeAuthEmailHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function sendAuthEmail(
  to: string,
  subject: string,
  html: string,
  text: string,
): Promise<void> {
  const apiKey = (process.env.RESEND_API_KEY || "").trim();
  const from = getVerifiedSender();
  if (!apiKey) throw new Error("Transactional email credential is not configured.");

  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: { Authorization: "Bearer " + apiKey, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error("Transactional email delivery was rejected.");
}

async function authRedirect(path: "/account" | "/reset-password"): Promise<string> {
  const raw = (process.env.GT_PUBLIC_SITE_URL || "https://store.garhy.tech").trim();
  const origin = new URL(raw);
  if (origin.protocol !== "https:" || origin.hostname !== "store.garhy.tech") {
    throw new Error("Authentication redirect origin is not approved.");
  }
  return new URL(path, origin.origin).toString();
}

/**
 * Generates a single-use Supabase magic-link OTP and delivers it through the
 * configured transactional provider. Unknown addresses receive the same
 * browser response, and are never created by the sign-in flow.
 */
export const requestEmailSignInOtp = createServerFn({ method: "POST" })
  .middleware([authOtpRequestRateLimit])
  .validator(z.object({ email: z.string().trim().email().max(254) }))
  .handler(async ({ data }): Promise<EmailOtpRequestResult> => {
    const email = data.email.toLowerCase();
    try {
      const admin = createAuthAdminClient();
      if (!(await hasRegisteredEmail(admin, email))) {
        return { accepted: true, resendAfterSeconds: 60 };
      }

      const { data: generated, error } = await admin.auth.admin.generateLink({
        type: "magiclink",
        email,
        options: { redirectTo: await authRedirect("/account") },
      });
      if (error || !generated?.properties?.email_otp) {
        throw new Error("Could not generate sign-in verification code.");
      }

      const otp = generated.properties.email_otp;
      const html =
        '<!doctype html><html lang="ar" dir="rtl"><body style="margin:0;padding:32px;background:#f4f7fc;font-family:Arial,sans-serif;color:#10213d">' +
        '<main style="max-width:480px;margin:auto;padding:28px;border-radius:20px;background:#fff">' +
        '<p style="font-weight:700;color:#1769e0">HΛW¥Λ × GΛRH¥ TΞCH</p>' +
        '<h1 style="font-size:22px">رمز تسجيل الدخول</h1>' +
        '<p style="line-height:1.8">استخدم الرمز التالي لإكمال تسجيل الدخول. لا تشاركه مع أي شخص.</p>' +
        '<div style="margin:24px 0;padding:18px;text-align:center;border-radius:14px;background:#eef4ff;letter-spacing:8px;font-size:30px;font-weight:800" dir="ltr">' +
        otp +
        "</div>" +
        '<p style="font-size:12px;color:#65748b">إذا لم تطلب هذا الرمز، فتجاهل الرسالة.</p>' +
        "</main></body></html>";
      await sendAuthEmail(
        email,
        "رمز تسجيل الدخول | HΛW¥Λ × GΛRH¥ TΞCH",
        html,
        "HΛW¥Λ × GΛRH¥ TΞCH sign-in code: " + otp + ". Do not share this code.",
      );
      return { accepted: true, resendAfterSeconds: 60 };
    } catch {
      return { accepted: false, reason: "unavailable" };
    }
  });

/**
 * Delivers a Supabase recovery action link through the same verified sender.
 * Unknown accounts receive the same generic success response.
 */
export const requestPasswordRecovery = createServerFn({ method: "POST" })
  .middleware([authOtpRequestRateLimit])
  .validator(z.object({ email: z.string().trim().email().max(254) }))
  .handler(async ({ data }): Promise<EmailOtpRequestResult> => {
    const email = data.email.toLowerCase();
    try {
      const admin = createAuthAdminClient();
      if (!(await hasRegisteredEmail(admin, email))) {
        return { accepted: true, resendAfterSeconds: 60 };
      }

      const { data: generated, error } = await admin.auth.admin.generateLink({
        type: "recovery",
        email,
        options: { redirectTo: await authRedirect("/reset-password") },
      });
      if (error || !generated?.properties?.action_link) {
        throw new Error("Could not generate recovery action link.");
      }

      const safeLink = escapeAuthEmailHtml(generated.properties.action_link);
      const html =
        '<!doctype html><html lang="ar" dir="rtl"><body style="margin:0;padding:32px;background:#f4f7fc;font-family:Arial,sans-serif;color:#10213d">' +
        '<main style="max-width:480px;margin:auto;padding:28px;border-radius:20px;background:#fff">' +
        '<p style="font-weight:700;color:#1769e0">HΛW¥Λ × GΛRH¥ TΞCH</p>' +
        '<h1 style="font-size:22px">استعادة كلمة المرور</h1>' +
        '<p style="line-height:1.8">استخدم الرابط الآمن التالي لإنشاء كلمة مرور جديدة. إذا لم تطلب الاستعادة فتجاهل الرسالة.</p>' +
        '<p style="margin:26px 0"><a href="' + safeLink + '" style="display:inline-block;padding:13px 20px;border-radius:11px;background:#1769e0;color:#fff;text-decoration:none;font-weight:700">إعادة تعيين كلمة المرور</a></p>' +
        '<p style="font-size:12px;color:#65748b">هذا الرابط مخصص لك ولمرة واحدة.</p>' +
        "</main></body></html>";
      await sendAuthEmail(
        email,
        "استعادة كلمة المرور | HΛW¥Λ × GΛRH¥ TΞCH",
        html,
        "Reset your HΛW¥Λ × GΛRH¥ TΞCH password using this single-use link: " + generated.properties.action_link,
      );
      return { accepted: true, resendAfterSeconds: 60 };
    } catch {
      return { accepted: false, reason: "unavailable" };
    }
  });

/**
 * Server-side defense-in-depth for the `_authenticated` route group. The route
 * also checks the session client-side, but this revalidates the bearer token at
 * the server boundary (via the generated `requireSupabaseAuth` middleware) and
 * is rate limited to blunt credential-stuffing against the guard.
 */
export const verifyAuthenticated = createServerFn({ method: "GET" })
  .middleware([authGuardRateLimit, requireSupabaseAuth])
  .handler(async () => {
    return { ok: true as const };
  });

/**
 * Server-side defense-in-depth for the admin section. Reuses `requireAdmin`
 * (rate limit + bearer-token validation + admin-role check) so the admin route
 * cannot be entered on a client-only `has_role` check alone.
 */
export const verifyAdmin = createServerFn({ method: "GET" })
  .middleware([requireAdmin])
  .handler(async () => {
    return { ok: true as const };
  });
