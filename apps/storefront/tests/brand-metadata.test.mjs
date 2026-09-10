import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("GARHY TECH social, favicon and app identity use the canonical WebP", () => {
  const route = read("src/routes/__root.tsx");
  assert.match(route, /garhy-primary-brand\.webp/);
  assert.match(route, /image\/webp/);
  assert.match(route, /twitter:card/);
  assert.match(route, /summary/);
  assert.match(route, /manifest\.webmanifest/);

  for (const asset of [
    "public/assets/garhy-primary-brand.webp",
    "public/assets/hana-ai.webp",
    "public/manifest.webmanifest",
  ]) {
    assert.equal(existsSync(new URL(asset, root)), true, `${asset} must exist`);
  }
});

test("brand manifest declares the canonical standalone app icon", () => {
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.equal(manifest.short_name, "GARHY TECH");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.icons.length, 1);
  assert.equal(manifest.icons[0].src, "/assets/garhy-primary-brand.webp");
  assert.equal(manifest.icons[0].sizes, "256x256");
  assert.equal(manifest.icons[0].type, "image/webp");
});
