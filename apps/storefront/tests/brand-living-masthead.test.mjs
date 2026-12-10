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
  assert.match(living, /data-static-masthead/);
  assert.match(living, /data-mobile-masthead-artwork/);
  assert.match(living, /MASTHEAD_CSS/);
  assert.doesNotMatch(living, /prefers-reduced-motion|IntersectionObserver|animation-play-state|setInterval|requestAnimationFrame/);
  assert.match(living, /className="gt-live__mark"/);
  assert.match(living, /BRAND_NAME = "HΛW¥A STORE"/);
  assert.match(cartBanner, /<LivingBackdrop/);
  assert.match(cart, /<CartHeroArtwork/);

  for (const asset of [
    "garhy-cart-3d.webp",
    "gt-mobile-header-hd.webp",
    "gt-hero-night.webp",
    "gt-hero-flow.webp",
  ]) {
    assert.ok(restore.includes(`"${asset}"`), `${asset} must be restored before the build`);
  }
  assert.match(pkg, /"ci": "pnpm run assets && /);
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
  assert.match(nav, /<HanaAvatar3D size=\{50\} staticMode \/>/);
  assert.match(bot, /<HanaAvatar3D size=\{52\} state="idle" staticMode \/>/);
  assert.match(hana, /state=\{sending \? "think" : avatarState\}/);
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
