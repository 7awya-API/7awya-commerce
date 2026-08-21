import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");
const source = (relativePath) => readFile(path.join(srcRoot, relativePath), "utf8");

test("mobile account, categories and empty catalog use intentional GARHY surfaces", async () => {
  const [auth, categories, homeRoute] = await Promise.all([
    source("routes/auth.tsx"),
    source("components/commerce/mobile-reference-categories.tsx"),
    source("routes/index.tsx"),
  ]);

  assert.match(auth, /\/assets\/gt-developer-mark\.webp/);
  assert.match(auth, /data-reference-account-guest/);
  assert.doesNotMatch(auth, /ImageIcon/);
  assert.doesNotMatch(auth, /Millions of products from global brands/);
  assert.doesNotMatch(auth, /أكثر من ملايين المنتجات/);

  assert.match(categories, /data-reference-mobile-categories/);
  assert.match(categories, /Every category in one place/);
  assert.doesNotMatch(categories, /ImageIcon/);
  assert.match(categories, /useReducedMotion/);

  assert.match(homeRoute, /data-reference-mobile-empty-catalog/);
  assert.match(homeRoute, /We do not show demo inventory/);
  assert.match(homeRoute, /bg-background md:min-h-screen/);
  assert.doesNotMatch(homeRoute, /min-h-screen bg-background/);
});
