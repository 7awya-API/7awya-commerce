import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";

function collect(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? collect(file) : [file];
  });
}

test("storefront media contract serves approved brand artwork and responsive product media", () => {
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
  const banner = "public/assets/banners/hawiya-port-orange.svg";
  const avatar = "public/assets/avatars/hawiya-avatars-sprite.webp";
  const images = collect("public").filter((file) => /\.(?:png|jpe?g|webp|gif|avif|ico|svg)$/i.test(file));

  assert.match(root, /img, picture, video, canvas \{ max-width: 100%; \}/);
  assert.doesNotMatch(root, /img, picture, video, canvas \{\s*display: none !important/);
  assert.ok(existsSync(banner), "the approved HAWYA route banner must be shipped");
  assert.ok(existsSync(avatar), "the optimized avatar sprite must remain available");
  assert.ok(images.some((file) => file.split(path.sep).join("/") === banner));
  assert.equal(manifest.icons.length, 0);
});
