import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const storefrontRoot = process.cwd();
const readStorefront = (relativePath) =>
  readFile(path.join(storefrontRoot, "src", relativePath), "utf8");

test("GARHY contact directory is members-only, server-gated and not globally mounted", async () => {
  const [deferred, route, center, contactFn, bottomNav, bot, auth] = await Promise.all([
    readStorefront("components/layout/deferred-global-ui.tsx"),
    readStorefront("routes/contact.tsx"),
    readStorefront("components/common/contact-center.tsx"),
    readStorefront("lib/api/contact.functions.ts"),
    readStorefront("components/layout/mobile-bottom-nav.tsx"),
    readStorefront("components/common/gt-bot-float.tsx"),
    readStorefront("routes/auth.tsx"),
  ]);

  assert.doesNotMatch(deferred, /ContactDirectoryFooter|AuthMethodShortcut/);
  assert.match(route, /ssr: false/);
  assert.match(route, /verifyAuthenticated/);
  assert.match(route, /getProtectedContactDirectory/);
  assert.match(contactFn, /requireSupabaseAuth/);
  assert.match(contactFn, /authGuardRateLimit/);
  assert.match(contactFn, /await import\("@\/lib\/contact-directory"\)/);

  assert.match(center, /data-protected-contact-directory/);
  assert.match(center, /data-contact-action/);
  assert.doesNotMatch(center, /@garhy\.ai|\+201222339088|201222339088|wa\.me/);

  assert.doesNotMatch(bottomNav, /PRIMARY_WHATSAPP|@\/lib\/contact-directory|wa\.me|data-whatsapp-nav-trigger/);
  assert.doesNotMatch(bot, /PRIMARY_WHATSAPP|@\/lib\/contact-directory|wa\.me|data-gt-bot-whatsapp/);
  assert.match(bot, /data-gt-bot-contact/);
  assert.match(bot, /to="\/contact"/);

  assert.match(auth, /data-auth-otp-method/);
  assert.match(auth, /to="\/otp"/);
});
