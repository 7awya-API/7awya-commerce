import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const assetsRoot = path.resolve("public/assets");
const brandRoot = path.resolve("public/brand");
const legacyBrandAssets = [
  "app-cover.webp",
  "garhy-tech-logo.webp",
  "gt-developer-mark.webp",
  "gt-hero-emblem.webp",
  "og-garhy-tech.jpg",
];

test("GARHY TECH corporate WebP stays compressed and legacy brand media is absent", async () => {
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

test("HΛW¥Λ STORE home renders the inline emblem and never preloads the retired raster masthead", async () => {
  const [mark, header, homeRoute, themeContract] = await Promise.all([
    readFile(path.join(brandRoot, "hawiya-symbol.svg"), "utf8"),
    readFile(path.resolve("src/components/layout/site-header.tsx"), "utf8"),
    readFile(path.resolve("src/routes/index.tsx"), "utf8"),
    readFile(path.resolve("src/night-surface-contract.css"), "utf8"),
  ]);

  assert.match(mark, /^<svg/);
  assert.ok(Buffer.byteLength(mark) < 4_000, "HΛW¥Λ symbol must stay lightweight");\n  await assert.rejects(access(path.join(assetsRoot, "super-mark.svg")));

  for (const source of [header, homeRoute]) {
    assert.doesNotMatch(source, /gt-mobile-header(?:-hd)?\.webp/);
    assert.doesNotMatch(source, /MOBILE_MASTHEAD_SRC_SET/);
  }
  assert.doesNotMatch(homeRoute, /imageSrcSet/);
  assert.doesNotMatch(themeContract, /url\("\/assets\/gt-mobile-header/);
  assert.doesNotMatch(homeRoute, /gt-mobile-commerce-stage\.jpg/);
});
