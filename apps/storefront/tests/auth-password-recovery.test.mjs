import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (relativePath) => readFile(path.resolve(relativePath), "utf8");

test("password sign-in is explicit, accessible, and links to recovery", async () => {
  const authRoute = await read("src/routes/auth.tsx");

  assert.match(authRoute, /supabase\.auth\.signInWithPassword/);
  assert.match(authRoute, /autoComplete="email"/);
  assert.match(authRoute, /autoComplete="current-password"/);
  assert.match(authRoute, /to="\/forgot-password"/);
  assert.match(authRoute, /هل نسيت كلمة السر؟/);
  assert.match(authRoute, /Forgot password\?/);
  assert.match(authRoute, /aria-label=/);
  assert.match(authRoute, /role="alert"/);
  assert.match(authRoute, /<BrandMark/);
  assert.doesNotMatch(authRoute, /<img/, "the auth screens load no image file");
  assert.doesNotMatch(authRoute, /console\.(?:log|info|warn|error).*password/i);
});

test("forgot-password flow is enumeration-safe and points back to store recovery", async () => {
  const forgotRoute = await read("src/routes/forgot-password.tsx");

  assert.match(forgotRoute, /supabase\.auth\.resetPasswordForEmail/);
  assert.match(forgotRoute, /window\.location\.origin}\/reset-password/);
  assert.match(forgotRoute, /إذا كان البريد الإلكتروني مرتبطًا بحساب/);
  assert.match(forgotRoute, /never reveal whether an email is registered/);
  assert.match(forgotRoute, /name: "robots", content: "noindex,nofollow"/);
  assert.match(forgotRoute, /AuthRecoveryShell/);
  assert.doesNotMatch(forgotRoute, /Email does not exist|email is not registered/i);
});

test("reset-password flow validates recovery, updates password, and clears the local session", async () => {
  const resetRoute = await read("src/routes/reset-password.tsx");

  assert.match(resetRoute, /PASSWORD_RECOVERY/);
  assert.match(resetRoute, /supabase\.auth\s*\.\s*getSession/);
  assert.match(resetRoute, /supabase\.auth\.updateUser\(\{ password \}\)/);
  assert.match(resetRoute, /supabase\.auth\.signOut\(\{ scope: "local" \}\)/);
  assert.match(resetRoute, /autoComplete="new-password"/);
  assert.match(resetRoute, /password !== confirmPassword/);
  assert.match(resetRoute, /password\.length < 8/);
  assert.match(resetRoute, /invalid or expired/);
  assert.match(resetRoute, /AuthRecoveryShell/);
});

test("recovery branding uses the Hawiya Store emblem without exposing secrets", async () => {
  const [shell, brandMark, client, publicConfig] = await Promise.all([
    read("src/components/auth/auth-recovery-shell.tsx"),
    read("src/components/common/brand-mark.tsx"),
    read("src/integrations/supabase/client.ts"),
    read("src/integrations/supabase/public-config.ts"),
  ]);

  assert.match(shell, /<BrandMark/);
  assert.match(shell, /pointer-events-none/);
  assert.match(shell, /Hawiya Store/);
  assert.match(shell, /Hawiya Store by GARHY TECH/);
  assert.doesNotMatch(shell, /SUPER Store/);
  assert.doesNotMatch(shell, /\.webp/);
  // Decorative marks render without a title and are hidden from assistive tech.
  assert.match(brandMark, /aria-hidden=\{title \? undefined : true\}/);

  assert.match(client, /persistSession: true/);
  assert.match(client, /autoRefreshToken: true/);
  // Browser and Worker must target the same live project (GARHY Platform).
  assert.match(publicConfig, /https:\/\/uogjtebmwlholssfejnm\.supabase\.co/);
  assert.match(publicConfig, /sb_publishable_[A-Za-z0-9_]+/);
  assert.doesNotMatch(publicConfig, /mtbnoqqfhpplpgzzgnth|zuvcvsrmrhgybgwkuvfo/);
  assert.doesNotMatch(publicConfig, /service_role|sb_secret_/i);
});

test("auth modal still traps keyboard focus and follows browser history", async () => {
  const authRoute = await read("src/routes/auth.tsx");
  assert.match(authRoute, /aria-modal="true"/);
  assert.match(authRoute, /mobileAuthDialogRef\.current\?\.querySelectorAll/);
  assert.match(authRoute, /event\.key === "Escape"/);
  assert.match(authRoute, /event\.key !== "Tab"/);
  assert.match(authRoute, /window\.history\.pushState/);
  assert.match(authRoute, /window\.addEventListener\("popstate"/);
  assert.match(authRoute, /mobileAuthTrigger\?\.focus\(\)/);
});
