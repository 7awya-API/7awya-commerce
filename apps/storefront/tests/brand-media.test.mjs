import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const assetsRoot = path.resolve("public/assets");
const legacyBrandAssets = [
  "app-cover.webp",
  "garhy-tech-logo.webp",
  "gt-developer-mark.webp",
  "gt-hero-emblem.webp",
  "og-garhy-tech.jpg",
];

test("GARHY TECH primary WebP is compressed and legacy brand media is absent", async () => {
  const brand = await readFile(path.join(assetsRoot, "garhy-primary-brand.webp"));
  assert.ok(brand.byteLength > 0);
  assert.ok(brand.byteLength <= 20_000, `primary brand image is ${brand.byteLength} bytes`);
  assert.equal(brand.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(brand.subarray(8, 12).toString("ascii"), "WEBP");

  for (const asset of legacyBrandAssets) {
    await assert.rejects(access(path.join(assetsRoot, asset)));
  }
  await assert.rejects(access(path.join(assetsRoot, "logo.png")));
  await assert.rejects(access(path.join(assetsRoot, "intro")));
});
