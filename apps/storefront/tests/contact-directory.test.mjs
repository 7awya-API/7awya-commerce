import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const storefrontRoot = process.cwd();
const readStorefront = (relativePath) =>
  readFile(path.join(storefrontRoot, "src", relativePath), "utf8");

const PUBLIC_EMAILS = ["founder@garhy.tech", "founder@garhy.ai", "security@garhy.tech"];

test("public contact is limited to three department buttons with no phones", async () => {
  const [directory, buttons, center, footerDirectory, bottomNav, bot] = await Promise.all([
    readStorefront("lib/contact-directory.ts"),
    readStorefront("components/common/contact-buttons.tsx"),
    readStorefront("components/common/contact-center.tsx"),
    readStorefront("components/layout/contact-directory-footer.tsx"),
    readStorefront("components/layout/mobile-bottom-nav.tsx"),
    readStorefront("components/common/gt-bot-float.tsx"),
  ]);
  const publicSources = [directory, buttons, center, footerDirectory, bottomNav, bot].join("\n");

  for (const email of PUBLIC_EMAILS) {
    assert.ok(directory.includes(email), `${email} is missing from the directory`);
  }
  const listed = directory.match(/[a-z0-9._-]+@[a-z0-9.-]+\.[a-z]+/gi) ?? [];
  assert.deepEqual([...new Set(listed)].sort(), [...PUBLIC_EMAILS].sort());

  assert.doesNotMatch(publicSources, /PRIMARY_PHONE|PRIMARY_WHATSAPP|wa\.me|tel:|whatsapp/i);
  assert.doesNotMatch(publicSources, /\+?20\s?1\d{2}\s?\d{3}\s?\d{4}/);
  // Addresses are only used in mailto hrefs, never rendered as visible text.
  assert.doesNotMatch(buttons, /\{department\.email\}/);
  assert.match(footerDirectory, /data-contact-directory/);
  assert.match(footerDirectory, /<ContactButtons/);
  assert.match(center, /<ContactButtons/);
  assert.match(bot, /Global Hana panel with no standalone launcher/);
});
