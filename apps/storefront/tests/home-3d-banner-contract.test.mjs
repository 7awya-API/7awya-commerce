import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const mobileHome = readFileSync("src/components/home/mobile-reference-home.tsx", "utf8");
const logo = readFileSync("src/components/common/logo.tsx", "utf8");

test("brand name is consistent across the accessible logo and mobile hero", () => {
  assert.match(logo, /aria-label="HΛW¥A STORE"/);
  assert.doesNotMatch(logo, /HΛW¥Λ STORE/);
});

test("mobile hero uses distinct local campaign scenes and mobile-only image loading", () => {
  const images = [...mobileHome.matchAll(/image: "(\/assets\/banners\/[^"]+)"/g)].map(
    (match) => match[1],
  );

  assert.equal(images.length, 3);
  assert.equal(new Set(images).size, 3);
  for (const image of images) {
    assert.ok(existsSync(`public${image}`), `Missing hero asset: ${image}`);
  }

  assert.match(mobileHome, /<picture className="absolute inset-0 block h-full w-full">/);
  assert.match(mobileHome, /media="\(max-width: 767px\)"/);
  assert.match(mobileHome, /srcSet=\{slide\.imageSrcSet \?\? slide\.image\}/);
  assert.match(mobileHome, /src="data:image\/gif;base64,/);
  assert.match(mobileHome, /data-home-hero-image/);
  assert.match(mobileHome, /data-home-static-hero/);
  assert.doesNotMatch(mobileHome, /setInterval|data-auto-advance-ms|data-home-auto-hero/);
  assert.match(mobileHome, /preloadedHeroImages\.current\.has\(nextSlide\.image\)/);
  assert.match(mobileHome, /media\.addEventListener\("change", preloadNext\)/);
  assert.doesNotMatch(mobileHome, /HERO_SLIDES\.map\(\(\{ image \}\) =>/);
  assert.doesNotMatch(mobileHome, /data-home-banner-media-slot/);
});
