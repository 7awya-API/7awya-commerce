import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("SUPER Store social, favicon and app identity use the canonical vector mark", () => {
  const route = read("src/routes/__root.tsx");
  assert.match(route, /\/assets\/super-mark\.svg/);
  assert.match(route, /image\/svg\+xml/);
  assert.match(route, /\/og\.png/);
  assert.match(route, /og:image:secure_url/);
  assert.match(route, /og:image:type.*image\/png/);
  assert.match(route, /og:image:width.*480/);
  assert.match(route, /og:image:height.*252/);
  assert.match(route, /og:site_name.*SUPER Store/);
  assert.match(route, /twitter:card.*summary_large_image/);
  assert.match(route, /apple-touch-icon/);
  assert.match(route, /manifest\.webmanifest/);
  assert.match(route, /https:\/\/store\.garhy\.tech/);
  assert.doesNotMatch(route, /garhy-social-preview\.jpg|garhy-link-preview\.jpg/);

  for (const asset of [
    "public/assets/super-mark.svg",
    "public/assets/hana-ai.webp",
    "public/manifest.webmanifest",
    "src/routes/og[.]png.ts",
    "src/routes/apple-touch-icon[.]png.ts",
  ]) {
    assert.equal(existsSync(new URL(asset, root)), true, `${asset} must exist`);
  }
});

test("brand manifest declares the SUPER Store standalone app identity", () => {
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.equal(manifest.name, "SUPER Store");
  assert.equal(manifest.short_name, "SUPER");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.theme_color, "#1b3cff");
  assert.ok(manifest.icons.length >= 1);
  assert.equal(manifest.icons[0].src, "/assets/super-mark.svg");
  assert.equal(manifest.icons[0].sizes, "any");
  assert.equal(manifest.icons[0].type, "image/svg+xml");
  assert.ok(
    manifest.icons.some((icon) => icon.src === "/apple-touch-icon.png" && icon.sizes === "180x180"),
    "manifest must keep a 180x180 PNG icon for iOS",
  );
});
