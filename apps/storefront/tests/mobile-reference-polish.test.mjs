import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");
const source = (relativePath) => readFile(path.join(srcRoot, relativePath), "utf8");

test("mobile account and categories use real GARHY identity without placeholder artwork", async () => {
  const [auth, categories] = await Promise.all([
    source("routes/auth.tsx"),
    source("components/commerce/mobile-reference-categories.tsx"),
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
});
