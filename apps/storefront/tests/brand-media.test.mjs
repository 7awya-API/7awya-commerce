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

test("mobile masthead has a high-DPR source without a duplicate CSS background", async () => {
  const [asset, header, root, themeContract] = await Promise.all([
    readFile(path.join(assetsRoot, "gt-mobile-header-hd.webp")),
    readFile(path.resolve("src/components/layout/site-header.tsx"), "utf8"),
    readFile(path.resolve("src/routes/__root.tsx"), "utf8"),
    readFile(path.resolve("src/night-surface-contract.css"), "utf8"),
  ]);

  assert.equal(asset.subarray(0, 4).toString("ascii"), "RIFF");
  assert.equal(asset.subarray(8, 12).toString("ascii"), "WEBP");
  assert.ok(asset.byteLength >= 100_000, "HD masthead must retain visible detail");
  assert.ok(asset.byteLength <= 220_000, `HD masthead is ${asset.byteLength} bytes`);

  const frameSignature = asset.indexOf(Buffer.from([0x9d, 0x01, 0x2a]));
  assert.ok(frameSignature > 0, "expected a lossy WebP frame signature");
  const width = asset.readUInt16LE(frameSignature + 3) & 0x3fff;
  const height = asset.readUInt16LE(frameSignature + 5) & 0x3fff;
  assert.equal(width, 1774);
  assert.equal(height, 887);

  assert.match(header, /gt-mobile-header-hd\.webp 1774w/);
  assert.match(header, /width="1774"/);
  assert.match(header, /height="887"/);
  assert.match(header, /fetchPriority="high"/);
  assert.match(root, /imageSrcSet/);
  assert.match(root, /imageSizes: "100vw"/);
  assert.doesNotMatch(themeContract, /url\("\/assets\/gt-mobile-header/);
  assert.doesNotMatch(root, /gt-mobile-commerce-stage\.jpg/);
});
