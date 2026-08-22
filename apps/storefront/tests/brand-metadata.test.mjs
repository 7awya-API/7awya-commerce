import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("GARHY TECH social and app identity metadata stays wired", () => {
  const route = read("src/routes/__root.tsx");
  assert.match(route, /og:image/);
  assert.match(route, /og-garhy-tech\.jpg/);
  assert.match(route, /summary_large_image/);
  assert.match(route, /manifest\.webmanifest/);

  for (const asset of [
    "public/assets/og-garhy-tech.jpg",
    "public/assets/app-cover.webp",
    "public/assets/hana-ai.webp",
    "public/assets/gt-hero-emblem.webp",
    "public/manifest.webmanifest",
  ]) {
    assert.equal(existsSync(new URL(asset, root)), true, `${asset} must exist`);
  }
});

test("brand manifest declares standalone app icons", () => {
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.equal(manifest.short_name, "GARHY TECH");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.icons.length, 1);
  assert.equal(manifest.icons[0].sizes, "640x640");
});
