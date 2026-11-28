import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (relativePath) => readFile(path.resolve(relativePath), "utf8");

test("living masthead and BOXY use the approved dark orange banner", async () => {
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
  assert.match(living, /hawiya-port-orange\.svg/);
  assert.match(living, /const BRAND_NAME = "HΛW¥Λ"/);
  assert.match(cartBanner, /LivingBackdrop/);
  assert.doesNotMatch(cartBanner, /backgroundImage|<img/);
  assert.match(cart, /<CartHeroArtwork/);

  assert.match(restore, /approved dark orange artwork retained/);
  assert.match(restore, /restoration disabled/);
  assert.doesNotMatch(
    restore,
    /execFileSync|fetch|writeFileSync|DESIGN_COMMIT|gt-mobile-header|gt-hero-|garhy-cart-3d/,
    "the build must never download or write remote artwork",
  );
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

test("product gallery renders catalog media without an animation library", async () => {
  const gallery = await read("src/components/commerce/product-gallery.tsx");
  assert.doesNotMatch(gallery, /framer-motion/);
  assert.match(gallery, /src=\{currentImage\}/);
  assert.match(gallery, /src=\{source\}/);
  assert.match(gallery, /onTouchEnd=\{handleTouchEnd\}/);
  assert.match(gallery, /Product image is not currently available/);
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
