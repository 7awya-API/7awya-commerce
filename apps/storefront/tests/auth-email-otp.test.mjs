import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (relativePath) => readFile(path.resolve(relativePath), "utf8");

test("email sign-in uses real existing-account Supabase OTP with bounded resend UX", async () => {
  const [authRoute, authFunctions, rateLimit, client, publicConfig, worker, settings] =
    await Promise.all([
      read("src/routes/auth.tsx"),
      read("src/lib/api/auth.functions.ts"),
      read("src/lib/rate-limit.ts"),
      read("src/integrations/supabase/client.ts"),
      read("src/integrations/supabase/public-config.ts"),
      read("../email-worker/src/supabase-auth.ts"),
      read("src/routes/_authenticated/account.settings.tsx"),
    ]);

  assert.match(authFunctions, /client\.auth\.signInWithOtp/);
  assert.match(authFunctions, /shouldCreateUser: false/);
  assert.match(authFunctions, /authOtpRequestRateLimit/);
  assert.match(authFunctions, /return \{ accepted: true, resendAfterSeconds: 60 \}/);
  assert.doesNotMatch(authFunctions, /console\.(?:log|info|warn|error).*email/i);

  assert.match(rateLimit, /name: "auth-email-otp"/);
  assert.match(rateLimit, /limit: 5/);
  assert.match(rateLimit, /windowMs: 10 \* 60_000/);

  assert.match(authRoute, /supabase\.auth\.verifyOtp/);
  assert.match(authRoute, /type: "email"/);
  assert.match(authRoute, /autoComplete="one-time-code"/);
  assert.match(authRoute, /pattern="\[0-9\]\{6\}"/);
  assert.match(authRoute, /data-otp-resend/);
  assert.match(authRoute, /EMAIL_OTP_PENDING_KEY/);
  assert.match(authRoute, /sessionStorage\.setItem/);
  assert.match(
    authRoute,
    /JSON\.stringify\(\{ email: normalized, resendAt: nextResendAt \}\)/,
  );
  assert.doesNotMatch(authRoute, /signInWithPassword|type: "sms"|function PhoneSignIn/);

  assert.match(authRoute, /supabase\.auth\.signUp/);
  assert.match(authRoute, /<Register idPrefix=\{idPrefix\} \/>/);
  assert.match(authRoute, /<AuthTabs idPrefix="desktop-" \/>/);
  assert.match(authRoute, /id=\{`\$\{idPrefix\}email`\}/);
  assert.match(authRoute, /id=\{`\$\{idPrefix\}r-phone`\}/);
  assert.match(authRoute, /لا ينشئ حسابًا جديدًا تلقائيًا/);
  assert.match(authRoute, /never creates a new account automatically/);

  assert.match(worker, /action === 'magiclink' \|\| action === 'reauthentication'/);
  assert.match(worker, /\^\\d\{6\}\$/);
  assert.match(settings, /supabase\.auth\.signOut\(\)/);

  assert.match(client, /persistSession: true/);
  assert.match(client, /autoRefreshToken: true/);
  assert.match(client, /GT_SUPABASE_PUBLISHABLE_KEY/);
  assert.match(publicConfig, /https:\/\/mtbnoqqfhpplpgzzgnth\.supabase\.co/);
  assert.match(publicConfig, /"sb_publishable_[A-Za-z0-9_-]+"/);
  assert.doesNotMatch(publicConfig, /service_role|sb_secret_/i);
});

test("auth modal traps visible keyboard focus and follows browser history", async () => {
  const authRoute = await read("src/routes/auth.tsx");
  assert.match(authRoute, /aria-modal="true"/);
  assert.match(authRoute, /mobileAuthDialogRef\.current\?\.querySelectorAll/);
  assert.match(authRoute, /event\.key === "Escape"/);
  assert.match(authRoute, /event\.key !== "Tab"/);
  assert.match(authRoute, /window\.history\.pushState/);
  assert.match(authRoute, /window\.addEventListener\("popstate"/);
  assert.match(authRoute, /const mobileAuthTrigger = mobileAuthTriggerRef\.current/);
  assert.match(authRoute, /mobileAuthTrigger\?\.focus\(\)/);
});
