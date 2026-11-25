import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (relativePath) => readFile(path.resolve(relativePath), "utf8");

test("living masthead renders on the home page only and stays cheap", async () => {
  const [living, cartBanner, header, home, cart, restore, pkg] = await Promise.all([
    read("src/components/brand/living-masthead.tsx"),
    read("src/components/commerce/cart-hero-artwork.tsx"),
    read("src/components/layout/site-header.tsx"),
    read("src/routes/index.tsx"),
    read("src/routes/cart.tsx"),
    read("scripts/restore-brand-assets.mjs"),
    read("package.json"),
  ]);

  assert.match(home, /<LivingMasthead \/>/);
  assert.doesNotMatch(header, /LivingMasthead/, "masthead must not push every page down");
  assert.match(living, /prefers-reduced-motion/);
  assert.match(living, /IntersectionObserver/);
  assert.match(living, /animation-play-state:paused/);
  // The masthead is image-free: a CSS scene plus an inline vector mark.
  assert.doesNotMatch(living, /<img/, "the masthead must load no raster artwork");
  assert.match(living, /gt-live__scene/);
  assert.match(living, /gt-live__mark/);
  assert.match(living, /const BRAND_NAME = "Hawiya Store"/);
  assert.match(living, /eyebrow = BRAND_NAME/);
  assert.doesNotMatch(cartBanner, /<img|\.webp/, "the cart banner must load no raster artwork");
  assert.match(cartBanner, /eyebrow="Hawiya Store"/);
  assert.match(cart, /<CartHeroArtwork/);

  // The storefront ships no image files, so nothing is restored before a build.
  // The script stays wired into "ci" and must stay a no-op that cannot fail.
  assert.doesNotMatch(restore, /\.webp/, "no raster artwork may be restored");
  assert.doesNotMatch(restore, /process\.exit\(1\)/, "the restore step must not fail a build");
  assert.match(pkg, /"ci": "node scripts\/restore-brand-assets\.mjs && /);
});

test("HANA tiara face is the single assistant identity across the chrome", async () => {
  const [face, root, nav, bot, hana, header] = await Promise.all([
    read("src/components/hana/hana-face.tsx"),
    read("src/routes/__root.tsx"),
    read("src/components/layout/mobile-bottom-nav.tsx"),
    read("src/components/common/gt-bot-float.tsx"),
    read("src/routes/_authenticated/hana.tsx"),
    read("src/components/layout/site-header.tsx"),
  ]);

  assert.match(face, /export const HANA_FACE_CSS/);
  assert.match(face, /prefers-reduced-motion:reduce/);
  assert.match(root, /<style>\{HANA_FACE_CSS\}<\/style>/);
  assert.match(nav, /<HanaBadge size=\{50\} \/>/);
  assert.match(bot, /<HanaBadge size=\{42\} \/>/);
  assert.match(hana, /state=\{sending \? "think" : "idle"\}/);
  assert.match(header, /<HanaFace size=\{24\} \/>/);
});

test("product gallery paints the first image immediately without an animation library", async () => {
  const gallery = await read("src/components/commerce/product-gallery.tsx");
  assert.doesNotMatch(gallery, /framer-motion/);
  assert.match(gallery, /fetchPriority=\{idx === 0 \? "high" : "auto"\}/);
  assert.match(gallery, /loading="eager"/);
  assert.match(gallery, /role="dialog"/);
  assert.match(gallery, /aria-modal="true"/);
});

test("mobile results filters really narrow the list", async () => {
  const results = await read("src/components/commerce/mobile-reference-results.tsx");
  assert.doesNotMatch(results, /framer-motion/);
  assert.match(results, /className="relative bg-background pb-40/, "results follow the theme");
  assert.doesNotMatch(results, /bg-white pb-40|bg-white px-3/);
  for (const key of ["offers", "freeShipping", "fastDelivery", "topRated", "priceMax", "brands"]) {
    assert.match(results, new RegExp(`filters\\.${key}`));
  }
  assert.match(results, /setFilters\(EMPTY_FILTERS\)/);
});
