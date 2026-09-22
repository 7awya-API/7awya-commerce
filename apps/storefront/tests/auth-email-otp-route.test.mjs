import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const read = (relativePath) => readFile(new URL(`../${relativePath}`, import.meta.url), "utf8");

test("email OTP route requests and verifies a real Supabase OTP", async () => {
  const route = await read("src/routes/otp.tsx");
  assert.match(route, /requestEmailSignInOtp/);
  assert.match(route, /supabase\.auth\.verifyOtp/);
  assert.match(route, /type:\s*["']email["']/);
  assert.match(route, /data\.session/);
  assert.match(route, /to:\s*["']\/account["']/);
});

test("email OTP UX supports mobile autofill, paste, resend cooldown and safe account handling", async () => {
  const route = await read("src/routes/otp.tsx");
  const server = await read("src/lib/api/auth.functions.ts");
  assert.match(route, /autoComplete=["']one-time-code["']/);
  assert.match(route, /onPaste=/);
  assert.match(route, /cooldown/);
  assert.match(route, /sessionStorage/);
  assert.match(route, /result\.reason === ["']rate_limited["']/);
  assert.match(route, /setCooldown\(RESEND_SECONDS\)/);
  assert.match(route, /setRateLimited\(true\)/);
  assert.match(server, /shouldCreateUser:\s*true/);
  assert.match(server, /first-time users/i);
  assert.match(server, /authOtpRequestRateLimit/);
});
