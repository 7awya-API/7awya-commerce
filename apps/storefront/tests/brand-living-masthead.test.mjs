import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (relativePath) => readFile(path.resolve(relativePath), "utf8");

test("living masthead and cart banner use the restored brand artwork", async () => {
  const [living, cartBanner, header, cart, restore, pkg] = await Promise.all([
    read("src/components/brand/living-masthead.tsx"),
    read("src/components/commerce/cart-hero-artwork.tsx"),
    read("src/components/layout/site-header.tsx"),
    read("src/routes/cart.tsx"),
    read("scripts/restore-brand-assets.mjs"),
    read("package.json"),
  ]);

  assert.match(header, /<LivingMasthead \/>/);
  assert.match(living, /prefers-reduced-motion/);
  assert.match(living, /\/assets\/garhy-cart-3d\.webp/);
  assert.match(living, /eyebrow = "SUPER Store"/);
  assert.match(cartBanner, /\/assets\/gt-hero-flow\.webp/);
  assert.match(cart, /<CartHeroArtwork/);

  for (const asset of [
    "garhy-cart-3d.webp",
    "gt-mobile-header-hd.webp",
    "gt-hero-night.webp",
    "gt-hero-flow.webp",
  ]) {
    assert.ok(restore.includes(`"${asset}"`), `${asset} must be restored before the build`);
  }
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
