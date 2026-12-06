import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const mobileHome = readFileSync("src/components/home/mobile-reference-home.tsx", "utf8");

test("mobile hero rotates through fixed, distinct HΛW¥A 3D banner assets", () => {
  const images = [...mobileHome.matchAll(/image: "(\/assets\/banners\/[^"]+)"/g)].map((match) => match[1]);

  assert.equal(images.length, 3);
  assert.equal(new Set(images).size, 3);
  for (const image of images) {
    assert.ok(existsSync(`public${image}`), `Missing hero asset: ${image}`);
  }

  assert.match(mobileHome, /src=\{slide\.image\}/);
  assert.match(mobileHome, /data-home-hero-image/);
  assert.match(mobileHome, /data-auto-advance-ms="5000"/);
  assert.match(mobileHome, /prefers-reduced-motion: reduce/);
  assert.match(mobileHome, /new window\.Image\(\)/);
  assert.doesNotMatch(mobileHome, /data-home-banner-media-slot/);
});
