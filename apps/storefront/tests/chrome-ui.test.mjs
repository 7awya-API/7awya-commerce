import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");

async function source(relativePath) {
  return readFile(path.join(srcRoot, relativePath), "utf8");
}

test("GARHY launch chrome keeps original bilingual UX contracts", async () => {
  const [announcement, languageToggle, rotatingHint, siteHeader] = await Promise.all([
    source("components/common/announcement-marquee.tsx"),
    source("components/common/language-toggle.tsx"),
    source("components/common/rotating-search-hint.tsx"),
    source("components/layout/site-header.tsx"),
  ]);

  assert.match(announcement, /قريبًا: الافتتاح والنشر الرسمي/);
  assert.match(announcement, /official launch of GARHY TECH/);
  assert.match(announcement, /التراخيص الرسمية/);
  assert.match(announcement, /product catalog/);
  assert.match(announcement, /prefers-reduced-motion/);

  assert.match(languageToggle, /setLang\(target\)/);
  assert.match(languageToggle, /English/);
  assert.match(languageToggle, /العربية/);

  assert.match(rotatingHint, /setInterval/);
  assert.match(rotatingHint, /هواتف وآيفون/);
  assert.match(rotatingHint, /phones and iPhone/);

  assert.match(siteHeader, /RotatingSearchHint/);
  assert.match(siteHeader, /LanguageToggle compact/);
  assert.match(siteHeader, /md:hidden/);

  const combined = `${announcement}\n${languageToggle}\n${rotatingHint}\n${siteHeader}`;
  assert.doesNotMatch(combined, /\bnoon\b/i);
});
