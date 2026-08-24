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
const PRIMARY_ASSET = "public/assets/garhy-primary-brand.webp";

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

test("the compressed GARHY primary image replaces every legacy storefront brand asset", () => {
  assert.equal(existsSync(PRIMARY_ASSET), true, `${PRIMARY_ASSET} must exist`);
  assert.ok(statSync(PRIMARY_ASSET).size > 0, "primary brand asset must not be empty");
  assert.ok(statSync(PRIMARY_ASSET).size < 30_000, "primary brand asset must remain web-compressed");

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
  for (const source of [rootSource, logoSource, heroSource]) {
    assert.match(source, /garhy-primary-brand\.webp/);
  }
  assert.match(rootSource, /image\/webp/);
  assert.match(rootSource, /night-surface-contract\.css/);
});
