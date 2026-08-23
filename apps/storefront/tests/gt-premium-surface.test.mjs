import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve("src");
const read = (file) => readFile(path.join(root, file), "utf8");

test("GT coded surface system avoids raster background dependencies", async () => {
  const css = await read("gt-surface-system.css");
  assert.match(css, /\[data-global-commerce-header\]/);
  assert.match(css, /\.gt-surface-agro/);
  assert.match(css, /\.gt-surface-automotive/);
  assert.match(css, /data-gt-appearance="night"/);
  assert.doesNotMatch(css, /url\([^)]*\.(?:png|jpe?g|webp)/i);
});

test("premium discovery provides slow continuous swipeable commerce rails", async () => {
  const discovery = await read("components/home/gt-premium-discovery.tsx");
  assert.match(discovery, /data-continuous-interest-rail/);
  assert.match(discovery, /data-continuous-campaign-rail/);
  assert.match(discovery, /data-continuous-product-rail/);
  assert.match(discovery, /useContinuousRail\(24\)/);
  assert.match(discovery, /onPointerDown: pause/);
  assert.match(discovery, /scrollLeft/);
  assert.match(discovery, /dir="ltr"/);
  assert.doesNotMatch(discovery, /Chevron|ArrowLeft|ArrowRight/);
});

test("agriculture, irrigation, cars and automotive parts are first-class discovery sections", async () => {
  const growth = await read("lib/commerce/growth-categories.ts");
  for (const slug of [
    "agricultural-seeds",
    "agricultural-pesticides",
    "agricultural-machinery",
    "irrigation-equipment",
    "automotive",
    "automotive-parts",
  ]) {
    assert.ok(growth.includes(`slug: "${slug}"`), `missing ${slug}`);
  }
  assert.match(growth, /only when verified data is available/);
});

test("moving cards reserve fixed geometry to prevent vertical page jitter", async () => {
  const css = await read("gt-surface-system.css");
  assert.match(css, /\[data-home-hero-card\][\s\S]*height: 174px/);
  assert.match(css, /\[data-reference-product-card\][\s\S]*height: 286px/);
  assert.match(css, /\[data-reference-product-card\] > div:first-child[\s\S]*height: 170px/);
});

test("empty cart illustration is code-drawn and has no raster or external image dependency", async () => {
  const [cart, illustration] = await Promise.all([
    read("components/commerce/mobile-reference-empty-cart.tsx"),
    read("components/commerce/gt-empty-cart-illustration.tsx"),
  ]);
  assert.match(cart, /GTEmptyCartIllustration/);
  assert.match(illustration, /<svg/);
  assert.match(illustration, /data-coded-cart-illustration/);
  assert.match(illustration, /url\(#gtCartBody\)/);
  assert.doesNotMatch(illustration, /<img|backgroundImage|https?:\/\//i);
  assert.doesNotMatch(illustration, /\.(?:png|jpe?g|webp|gif|avif)/i);
});
