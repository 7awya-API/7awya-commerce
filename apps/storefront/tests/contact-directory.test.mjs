import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const storefrontRoot = process.cwd();
const repoRoot = path.resolve(storefrontRoot, "../..");
const readStorefront = (relativePath) =>
  readFile(path.join(storefrontRoot, "src", relativePath), "utf8");
const readRepo = (relativePath) => readFile(path.join(repoRoot, relativePath), "utf8");

const EXPECTED_EMAILS = [
  "finance@garhy.ai",
  "founder@garhy.ai",
  "abuse@garhy.ai",
  "careers@garhy.ai",
  "noreply@garhy.ai",
  "privacy@garhy.ai",
  "support@garhy.ai",
  "security@garhy.ai",
  "business@garhy.ai",
  "legal@garhy.ai",
  "partnerships@garhy.ai",
  "notifications@garhy.ai",
];

const LEGACY_OMAN_NUMBER = "96876642688";
const EGYPT_NUMBER = "201222339088";

test("GARHY public contact directory uses the Egyptian phone and all approved department routes", async () => {
  const [
    directory,
    globalDirectory,
    footer,
    rootRoute,
    bottomNav,
    bot,
    channels,
    emails,
    hub,
    coreAssistant,
    override,
  ] = await Promise.all([
    readStorefront("lib/contact-directory.ts"),
    readStorefront("components/layout/contact-directory-footer.tsx"),
    readStorefront("components/layout/site-footer.tsx"),
    readStorefront("routes/__root.tsx"),
    readStorefront("components/layout/mobile-bottom-nav.tsx"),
    readStorefront("components/common/gt-bot-float.tsx"),
    readRepo("wp-content/themes/gt-marketplace-theme/inc/communications/channels.php"),
    readRepo("wp-content/themes/gt-marketplace-theme/inc/communications/emails.php"),
    readRepo("wp-content/themes/gt-marketplace-theme/inc/communications/hub.php"),
    readRepo("wp-content/plugins/gt-marketplace-core/src/Api/StoreAssistantController.php"),
    readRepo("wp-content/mu-plugins/gt-contact-channel-override.php"),
  ]);

  const publicContactSources = [
    directory,
    globalDirectory,
    footer,
    rootRoute,
    bottomNav,
    bot,
    channels,
    emails,
    hub,
    coreAssistant,
    override,
  ].join("\n");

  assert.doesNotMatch(publicContactSources, new RegExp(LEGACY_OMAN_NUMBER));
  assert.match(publicContactSources, new RegExp(EGYPT_NUMBER));
  assert.match(directory, /PRIMARY_PHONE_E164 = "\+201222339088"/);
  assert.match(directory, /PRIMARY_WHATSAPP = "201222339088"/);
  assert.match(globalDirectory, /data-contact-directory/);
  assert.match(globalDirectory, /data-global-contact-directory/);
  assert.match(globalDirectory, /data-primary-phone-link/);
  assert.match(globalDirectory, /data-primary-whatsapp-link/);
  assert.match(rootRoute, /<DeferredGlobalUI \/>/);
  assert.doesNotMatch(footer, /data-contact-directory/);
  assert.doesNotMatch(bot, /data-gt-bot-float|data-gt-bot-dragging/);
  assert.match(bot, /Global Hana panel with no standalone launcher/);

  for (const email of EXPECTED_EMAILS) {
    assert.ok(directory.includes(email), `${email} is missing from the storefront directory`);
    assert.ok(
      emails.includes(email),
      `${email} is missing from the WordPress communications routes`,
    );
  }

  assert.match(directory, /Ahmed Atef El Garhy/);
  assert.match(channels, /Ahmed Atef El Garhy/);
});
