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
 * could enumerate registered addresses. The same passwordless entry path is
 * valid for returning users and first-time users: Supabase creates the account
 * when needed and the browser completes authentication only after OTP verify.
 */
export const requestEmailSignInOtp = createServerFn({ method: "POST" })
  .middleware([authOtpRequestRateLimit])
  .validator(z.object({ email: z.string().trim().email().max(254) }))
  .handler(async ({ data }): Promise<EmailOtpRequestResult> => {
    try {
      const client = createClient(
        process.env.SUPABASE_URL || GT_SUPABASE_URL,
        process.env.SUPABASE_PUBLISHABLE_KEY || GT_SUPABASE_PUBLISHABLE_KEY,
        {
          auth: {
            persistSession: false,
            autoRefreshToken: false,
            detectSessionInUrl: false,
          },
        },
      );
      const { error } = await client.auth.signInWithOtp({
        email: data.email.toLowerCase(),
        options: { shouldCreateUser: true },
      });

      if (!error) return { accepted: true, resendAfterSeconds: 60 };

      // Privacy-safe server diagnostics only. Never log recipient, OTP, tokens,
      // provider payloads, or secrets; preserve the generic browser response.
      console.warn(
        JSON.stringify({
          event: "auth.email_otp.request_failed",
          status: error.status ?? null,
          code: error.code ?? "unknown",
        }),
      );

      if (error.status === 429 || error.code === "over_email_send_rate_limit") {
        return { accepted: false, reason: "rate_limited" };
      }
      if (typeof error.status === "number" && error.status >= 500) {
        return { accepted: false, reason: "unavailable" };
      }

      // Keep provider details private so the browser cannot distinguish account
      // state or internal auth policy from the generic passwordless entry flow.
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
