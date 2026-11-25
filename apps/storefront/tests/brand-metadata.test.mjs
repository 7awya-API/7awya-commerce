import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = new URL("../", import.meta.url);
const read = (path) => readFileSync(new URL(path, root), "utf8");

test("Hawiya Store social, favicon and app identity use the canonical marks", () => {
  const route = read("src/routes/__root.tsx");
  // Icons are served by generated routes; no icon file ships.
  assert.match(route, /\/favicon-96\.png/);
  assert.match(route, /\/apple-touch-icon\.png/);
  assert.doesNotMatch(route, /\/brand\/|\/assets\/[^")]+\.(svg|png|webp|ico)/);
  assert.match(route, /\/og\.png\?v=\d+/);
  assert.match(route, /og:image:secure_url/);
  assert.match(route, /og:image:type.*image\/png/);
  assert.match(route, /og:image:width.*1200/);
  assert.match(route, /og:image:height.*630/);
  assert.match(route, /og:site_name.*Hawiya Store/);
  assert.match(route, /twitter:card.*summary_large_image/);
  assert.match(route, /\/favicon-96\.png/);
  assert.match(route, /\/favicon\.ico/);
  assert.match(route, /apple-touch-icon/);
  assert.match(route, /manifest\.webmanifest/);
  assert.match(route, /application\/ld\+json/);
  assert.match(route, /"@type": "Organization"/);
  assert.match(route, /name: "keywords"/);
  assert.match(route, /https:\/\/store\.garhy\.tech/);

  // Retired artwork and names must never come back through this route.
  assert.doesNotMatch(route, /garhy-social-preview\.jpg|garhy-link-preview\.jpg/);
  assert.doesNotMatch(route, /super-mark/);
  assert.doesNotMatch(route, /SUPER Store/);

  for (const asset of [
    "public/manifest.webmanifest",
    "src/routes/og[.]png.ts",
    "src/routes/favicon-96[.]png.ts",
    "src/routes/favicon[.]ico.ts",
    "src/routes/apple-touch-icon[.]png.ts",
  ]) {
    assert.equal(existsSync(new URL(asset, root)), true, `${asset} must exist`);
  }
});

test("embedded raster routes carry valid PNG / ICO signatures and declared sizes", () => {
  const decode = (file) => {
    const source = read(file);
    const match = source.match(/DATA_BASE64 =\s*"([A-Za-z0-9+/=]+)"/);
    assert.ok(match, `${file} must embed base64 data`);
    return Buffer.from(match[1], "base64");
  };
  const og = decode("src/routes/og[.]png.ts");
  assert.equal(og.subarray(1, 4).toString("ascii"), "PNG");
  assert.equal(og.readUInt32BE(16), 1200);
  assert.equal(og.readUInt32BE(20), 630);
  assert.ok(og.byteLength < 300_000, "social card must stay under platform limits");

  const fav = decode("src/routes/favicon-96[.]png.ts");
  assert.equal(fav.subarray(1, 4).toString("ascii"), "PNG");
  assert.equal(fav.readUInt32BE(16), 96);
  assert.equal(fav.readUInt32BE(20), 96);

  const apple = decode("src/routes/apple-touch-icon[.]png.ts");
  assert.equal(apple.subarray(1, 4).toString("ascii"), "PNG");
  assert.equal(apple.readUInt32BE(16), 180);
  assert.equal(apple.readUInt32BE(20), 180);

  const ico = decode("src/routes/favicon[.]ico.ts");
  assert.equal(ico.readUInt16LE(0), 0);
  assert.equal(ico.readUInt16LE(2), 1);
  assert.ok(ico.readUInt16LE(4) >= 3, "favicon.ico must hold 16/32/48 sizes");
});

test("brand manifest declares the Hawiya Store standalone app identity", () => {
  const manifest = JSON.parse(read("public/manifest.webmanifest"));
  assert.equal(manifest.name, "Hawiya Store");
  assert.equal(manifest.short_name, "Hawiya");
  assert.equal(manifest.display, "standalone");
  assert.equal(manifest.theme_color, "#1769e0");
  assert.ok(manifest.icons.length >= 1);
  assert.equal(manifest.icons[0].src, "/favicon-96.png");
  assert.ok(manifest.icons.every((icon) => !icon.src.endsWith(".svg")),
    "the manifest must not point at an icon file that no longer ships");
  assert.ok(
    manifest.icons.some((icon) => icon.src === "/apple-touch-icon.png" && icon.sizes === "180x180"),
    "manifest must keep a 180x180 PNG icon for iOS",
  );
  assert.doesNotMatch(JSON.stringify(manifest), /SUPER|super-mark/);
});
