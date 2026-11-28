import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");
const source = (relativePath) => readFile(path.join(srcRoot, relativePath), "utf8");

test("search bar keeps the prefix fixed and types every real marketplace category", async () => {
  const [hint, mobileHeader, siteHeader, experience, growth, discovery] = await Promise.all([
    source("components/common/rotating-search-hint.tsx"),
    source("components/commerce/mobile-delivery-header.tsx"),
    source("components/layout/site-header.tsx"),
    source("lib/commerce/market-experience.ts"),
    source("lib/commerce/growth-categories.ts"),
    source("components/home/gt-premium-discovery.tsx"),
  ]);

  assert.match(hint, /const TYPE_INTERVAL_MS = 72/);
  assert.match(hint, /const DELETE_INTERVAL_MS = 36/);
  assert.match(hint, /const HOLD_INTERVAL_MS = 1250/);
  assert.match(hint, /const NEXT_CATEGORY_GAP_MS = 180/);
  assert.match(hint, /MARKET_CATEGORY_KEYS\.map\(\(key\) => copy\.universe\.labels\[key\]\)/);
  assert.doesNotMatch(hint, /GROWTH_CATEGORIES/);
  assert.match(hint, /Array\.from\(activeCategory\)/);
  assert.match(hint, /data-search-animation="typewriter"/);
  assert.match(hint, /data-search-category-count=\{categoryNames\.length\}/);
  assert.match(hint, /data-search-type-ms=\{TYPE_INTERVAL_MS\}/);
  assert.match(hint, /data-search-delete-ms=\{DELETE_INTERVAL_MS\}/);
  assert.match(hint, /data-search-hold-ms=\{HOLD_INTERVAL_MS\}/);
  assert.match(hint, /data-search-phase=\{phase\}/);
  assert.match(hint, /data-search-prefix/);
  assert.match(hint, /data-search-typed-category/);
  assert.match(hint, /data-search-typewriter-caret/);
  assert.match(hint, /\{copy\.searchPrefix\}/);
  assert.match(hint, /items-center/);
  assert.match(hint, /min-h-\[1\.6em\]/);
  assert.match(hint, /leading-\[1\.35\]/);
  assert.match(hint, /py-\[0\.08em\]/);
  assert.doesNotMatch(hint, /overflow-hidden|leading-none/);
  assert.doesNotMatch(discovery, /حركة هادئة|سحب مرن|Slow motion|flexible swipe/);
  assert.match(hint, /text-\[#ff7621\]/);
  assert.doesNotMatch(hint, /ROTATION_INTERVAL_MS/);
  assert.doesNotMatch(hint, /element\.animate/);
  assert.doesNotMatch(hint, /translateY/);
  assert.doesNotMatch(hint, /blur\(2px\)/);
  assert.doesNotMatch(hint, /copy\.searchTerms/);

  assert.match(mobileHeader, /<RotatingSearchHint className="min-w-0 flex-1 text-\[12px\]" \/>/);
  assert.match(siteHeader, /<RotatingSearchHint className="ms-3 min-w-0 flex-1" \/>/);

  assert.match(experience, /searchPrefix: "ابحث عن"/);
  assert.match(experience, /export const MARKET_CATEGORY_KEYS: MarketCategoryKey\[\] = \[/);

  const keyBlock = experience.match(
    /export const MARKET_CATEGORY_KEYS: MarketCategoryKey\[\] = \[([\s\S]*?)\];/,
  );
  assert.ok(keyBlock, "MARKET_CATEGORY_KEYS must remain the canonical core typewriter source");
  const keys = [...keyBlock[1].matchAll(/"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(keys.length, 33, "all 33 canonical marketplace categories must be typed");

  for (const key of [
    "agriculturalSeeds",
    "agriculturalPesticides",
    "agriculturalMachinery",
    "irrigationEquipment",
    "automotive",
    "automotiveParts",
  ]) {
    assert.ok(keys.includes(key), `${key} must live in the canonical category source`);
  }

  for (const label of [
    "البذور الزراعية",
    "المبيدات الزراعية",
    "الآلات الزراعية",
    "آلات ومعدات الري",
    "السيارات",
    "قطع غيار السيارات",
    "Agricultural Seeds",
    "Agricultural Pesticides",
    "Agricultural Machinery",
    "Irrigation Equipment",
    "Cars",
    "Automotive Parts",
  ]) {
    assert.ok(experience.includes(`\"${label}\"`), `missing localized label: ${label}`);
  }

  const growthSlugs = [...growth.matchAll(/slug:\s*"([^"]+)"/g)].map((match) => match[1]);
  assert.equal(growthSlugs.length, 6, "all six approved growth routes must remain defined");
  assert.ok(growthSlugs.includes("automotive"), "cars must be a canonical growth category");
  assert.equal(
    new Set(keys).size,
    keys.length,
    "the typewriter source must not duplicate canonical categories",
  );
});


test("storefront preserves normal motion and only limits it for reduced-motion users", async () => {
  const stylesheet = await source("styles.css");
  assert.doesNotMatch(stylesheet, /GLOBAL MOTION LOCK/);
  assert.doesNotMatch(stylesheet, /animation:\s*none\s*!important;\s*transition:\s*none\s*!important/);
  assert.match(stylesheet, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(stylesheet, /animation-duration:\s*0\.01ms\s*!important/);
  assert.match(stylesheet, /transition-duration:\s*0\.01ms\s*!important/);
  assert.match(stylesheet, /scroll-behavior:\s*auto\s*!important/);
});
