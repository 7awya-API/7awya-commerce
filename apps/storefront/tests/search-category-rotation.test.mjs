import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");
const source = (relativePath) => readFile(path.join(srcRoot, relativePath), "utf8");

test("search bar keeps the prefix fixed and rotates every marketplace category each second", async () => {
  const [hint, mobileHeader, siteHeader, experience] = await Promise.all([
    source("components/common/rotating-search-hint.tsx"),
    source("components/commerce/mobile-delivery-header.tsx"),
    source("components/layout/site-header.tsx"),
    source("lib/commerce/market-experience.ts"),
  ]);

  assert.match(hint, /const ROTATION_INTERVAL_MS = 1000/);
  assert.match(hint, /MARKET_CATEGORY_KEYS\.map\(\(key\) => copy\.universe\.labels\[key\]\)/);
  assert.match(hint, /data-search-category-count=\{MARKET_CATEGORY_KEYS\.length\}/);
  assert.match(hint, /data-search-rotation-ms=\{ROTATION_INTERVAL_MS\}/);
  assert.match(hint, /\{copy\.searchPrefix\}/);
  assert.doesNotMatch(hint, /copy\.searchTerms/);
  assert.doesNotMatch(hint, /2200/);

  assert.match(mobileHeader, /<RotatingSearchHint className="min-w-0 flex-1 text-\[12px\]" \/>/);
  assert.match(siteHeader, /<RotatingSearchHint className="ms-3 min-w-0 flex-1" \/>/);

  assert.match(experience, /searchPrefix: "ابحث عن"/);
  assert.match(experience, /export const MARKET_CATEGORY_KEYS: MarketCategoryKey\[\] = \[/);

  const keyBlock = experience.match(
    /export const MARKET_CATEGORY_KEYS: MarketCategoryKey\[\] = \[([\s\S]*?)\];/,
  );
  assert.ok(keyBlock, "MARKET_CATEGORY_KEYS must remain the canonical category rotation source");
  const keys = [...keyBlock[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(keys.length, 28, "all 28 canonical marketplace categories must rotate");
});
