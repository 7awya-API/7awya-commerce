import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const filePath = path.join(directory, entry.name);
    return entry.isDirectory() ? walk(filePath) : [filePath];
  }));
  return nested.flat();
}

test("storefront ships only the optimized customer-avatar sprite and cannot restore retired artwork", async () => {
  const root = await readFile("src/routes/__root.tsx", "utf8");
  const manifest = JSON.parse(await readFile("public/manifest.webmanifest", "utf8"));
  const restore = await readFile("scripts/restore-brand-assets.mjs", "utf8");
  const home = await readFile("src/routes/index.tsx", "utf8");
  const hero = await readFile("src/components/home/hero.tsx", "utf8");
  const cartDrawer = await readFile("src/components/commerce/cart-drawer.tsx", "utf8");
  const cartPage = await readFile("src/routes/cart.tsx", "utf8");
  const [avatar, avatarRegistry] = await Promise.all([
    readFile("src/components/common/customer-avatar.tsx", "utf8"),
    readFile("src/lib/customer-avatars.ts", "utf8"),
  ]);

  assert.match(root, /Store-wide image-free mode/);
  assert.match(root, /img, picture, video, canvas/);
  assert.match(root, /img\[data-customer-avatar-image\], img\[data-mfa-qr\] \{ display: block !important; \}/);
  assert.match(root, /img\[data-cart-product-image\] \{ display: block !important; \}/);
  assert.match(cartDrawer, /<img\s+data-cart-product-image\s+src=\{line\.product\.image\}/);
  assert.match(cartPage, /<img\s+data-cart-product-image\s+src=\{l\.product\.image\}/);
  assert.match(root, /background-image: none !important/);
  assert.doesNotMatch(home, /cssUrl|imageUrl|backgroundImage|background-image/);
  assert.doesNotMatch(hero, /imageUrl|backgroundImage|url\(/);
  assert.equal(manifest.icons.length, 0);
  assert.match(restore, /restoration disabled/);
  assert.doesNotMatch(restore, /execFileSync|writeFileSync|DESIGN_COMMIT|\.webp|\.svg/);
  assert.match(avatar, /data-customer-avatar-image/);
  assert.ok(avatarRegistry.includes("hawiya-avatars-sprite.webp"));
  assert.equal((avatarRegistry.match(/spriteIndex: \d/g) ?? []).length, 6);

  const publicFiles = await walk("public");
  const publicMedia = publicFiles.filter((file) => /\.(?:png|jpe?g|webp|gif|avif|ico|svg)$/i.test(file));
  assert.deepEqual(
    publicMedia.map((file) => file.split(path.sep).join("/")),
    ["public/assets/avatars/hawiya-avatars-sprite.webp"],
    "only the optimized six-portrait WebP sprite is allowed in public assets",
  );

  const sourceFiles = await walk("src");
  const textFiles = [...publicFiles, ...sourceFiles].filter((file) =>
    /\.(?:ts|tsx|js|jsx|mjs|cjs|css|html|webmanifest)$/i.test(file),
  );
  const offenders = [];
  for (const file of textFiles) {
    const source = await readFile(file, "utf8");
    const tags = [...source.matchAll(/<(?:img|motion\.img)\b[^>]*>/gis)].map((match) => match[0]);
    for (const tag of tags) {
      const hasRequest = /\b(?:src|srcSet)\s*=/.test(tag);
      const normalizedFile = file.split(path.sep).join("/");
      const cartDrawerImage =
        normalizedFile === "src/components/commerce/cart-drawer.tsx" &&
        /data-cart-product-image/.test(tag) &&
        /src=\{line\.product\.image\}/.test(tag);
      const cartPageImage =
        normalizedFile === "src/routes/cart.tsx" &&
        /data-cart-product-image/.test(tag) &&
        /src=\{l\.product\.image\}/.test(tag);
      const approved = /data-customer-avatar-image|data-mfa-qr/.test(tag) || cartDrawerImage || cartPageImage;
      if (hasRequest && !approved) offenders.push(file + " -> unapproved image source");
    }
    if (/<source\b[^>]*\bsrcSet\s*=/is.test(source)) offenders.push(file + " -> source srcSet");
  }
  assert.deepEqual([...new Set(offenders)], [], "only customer avatars, MFA QR and the two server-backed BOXY cart thumbnails may request raster images");
});
