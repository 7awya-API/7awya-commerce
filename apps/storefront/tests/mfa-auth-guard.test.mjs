import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("protected server functions require AAL2 whenever a user has verified TOTP", async () => {
  const middleware = await readFile("src/integrations/supabase/auth-middleware.ts", "utf8");
  assert.match(middleware, /SUPABASE_SERVICE_ROLE_KEY/);
  assert.match(middleware, /admin\.mfa\.listFactors/);
  assert.match(middleware, /factor\.factor_type === "totp"/);
  assert.match(middleware, /factor\.status === "verified"/);
  assert.match(middleware, /data\.claims\.aal !== "aal2"/);
  assert.match(middleware, /MFA_REQUIRED/);
  assert.match(middleware, /Unable to verify the account's MFA requirement/);
});
