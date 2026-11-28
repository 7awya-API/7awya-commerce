import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

test("storefront serves approved dark orange artwork and visible product media", async () => {
  const [root, manifest, banner, routeBanner, home, cartDrawer, cartPage, restore] = await Promise.all([
    readFile("src/routes/__root.tsx", "utf8"),
    readFile("public/manifest.webmanifest", "utf8").then(JSON.parse),
    readFile("public/assets/banners/hawiya-port-orange.svg", "utf8"),
    readFile("src/components/layout/storefront-route-banner.tsx", "utf8"),
    readFile("src/routes/index.tsx", "utf8"),
    readFile("src/components/commerce/cart-drawer.tsx", "utf8"),
    readFile("src/routes/cart.tsx", "utf8"),
    readFile("scripts/restore-brand-assets.mjs", "utf8"),
  ]);

  assert.match(root, /img, picture, video, canvas \{ max-width: 100%; \}/);
  assert.doesNotMatch(root, /img, picture, video, canvas \{\s*display: none !important/);
  assert.doesNotMatch(root, /background-image: none !important/);
  assert.match(routeBanner, /hawiya-port-orange\.svg/);
  assert.match(routeBanner, /data-storefront-route-banner/);
  assert.match(banner, /viewBox="0 0 1600 500"/);
  assert.match(banner, /#ff7621/);
  assert.match(home, /<LivingMasthead \/>/);
  assert.match(cartDrawer, /data-cart-product-image/);
  assert.match(cartPage, /data-cart-product-image/);
  assert.equal(manifest.theme_color, "#080d15");
  assert.equal(manifest.background_color, "#080d15");
  assert.equal(manifest.icons.length, 0);
  assert.match(restore, /approved dark orange artwork retained/);
  assert.match(restore, /restoration disabled/);
  assert.doesNotMatch(restore, /execFileSync|fetch\(|writeFileSync|DESIGN_COMMIT/);
});
