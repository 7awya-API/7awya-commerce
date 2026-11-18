import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { test } from "node:test";

const LEGACY_BRAND_ASSETS = [
  "app-cover.webp",
  "garhy-tech-logo.webp",
  "gt-developer-mark.webp",
  "gt-hero-emblem.webp",
  "og-garhy-tech.jpg",
];
const SUPER_MARK = "public/assets/super-mark.svg";

function collectTextFiles(root) {
  const results = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectTextFiles(path));
    } else if (/\.(?:ts|tsx|js|jsx|mjs|css|json|html)$/.test(entry.name)) {
      results.push(path);
    }
  }
  return results;
}

test("the SUPER Store vector emblem replaces every legacy storefront brand asset", () => {
  assert.equal(existsSync(SUPER_MARK), true, `${SUPER_MARK} must exist`);
  const mark = readFileSync(SUPER_MARK, "utf8");
  assert.match(mark, /<svg[\s>]/);
  assert.ok(statSync(SUPER_MARK).size > 0, "SUPER mark must not be empty");
  assert.ok(statSync(SUPER_MARK).size < 4_000, "SUPER mark must stay a lightweight vector");
  assert.doesNotMatch(mark, /<script|data:image\/(?:png|jpe?g|webp)/i);

  for (const asset of LEGACY_BRAND_ASSETS) {
    assert.equal(existsSync(join("public/assets", asset)), false, `${asset} must be removed`);
  }

  const staleReferences = [];
  for (const file of [...collectTextFiles("src"), ...collectTextFiles("public")]) {
    const source = readFileSync(file, "utf8");
    for (const asset of LEGACY_BRAND_ASSETS) {
      if (source.includes(asset)) staleReferences.push(`${relative(".", file)} -> ${asset}`);
    }
  }
  assert.deepEqual(staleReferences, []);

  const rootSource = readFileSync("src/routes/__root.tsx", "utf8");
  const logoSource = readFileSync("src/components/common/logo.tsx", "utf8");
  const heroSource = readFileSync("src/components/home/hero.tsx", "utf8");
  const brandMarkSource = readFileSync("src/components/common/brand-mark.tsx", "utf8");
  assert.match(rootSource, /\/assets\/super-mark\.svg/);
  assert.match(rootSource, /image\/svg\+xml/);
  assert.match(rootSource, /\/og\.png/);
  assert.match(rootSource, /night-surface-contract\.css/);
  assert.match(logoSource, /BrandMark/);
  assert.match(logoSource, /BrandWordmark/);
  assert.match(logoSource, /aria-label="SUPER Store"/);
  assert.match(heroSource, /BrandMark/);
  assert.match(brandMarkSource, /export function BrandMark/);
  assert.match(brandMarkSource, /export function BrandWordmark/);
});
