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

test("storefront media contract permits only the optimized portrait sprite and MFA setup QR", () => {
  const root = readFileSync("src/routes/__root.tsx", "utf8");
  const manifest = JSON.parse(readFileSync("public/manifest.webmanifest", "utf8"));
  assert.match(root, /img\[data-customer-avatar-image\], img\[data-mfa-qr\]/);
  assert.equal(manifest.icons.length, 0);
  const images = collect("public").filter((file) => /\.(?:png|jpe?g|webp|gif|avif|ico|svg)$/i.test(file));
  assert.deepEqual(images.map((file) => file.split(path.sep).join("/")), ["public/assets/avatars/hawiya-avatars-sprite.webp"]);
  assert.equal(existsSync("public/assets/avatars/hawiya-avatars-sprite.webp"), true);
});
