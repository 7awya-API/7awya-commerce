import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const filePath = path.join(directory, entry.name);
      return entry.isDirectory() ? walk(filePath) : [filePath];
    }),
  );
  return nested.flat();
}

test("storefront is image-free and cannot restore retired artwork", async () => {
  const root = await readFile("src/routes/__root.tsx", "utf8");
  const manifest = JSON.parse(await readFile("public/manifest.webmanifest", "utf8"));
  const restore = await readFile("scripts/restore-brand-assets.mjs", "utf8");
  const home = await readFile("src/routes/index.tsx", "utf8");
  const hero = await readFile("src/components/home/hero.tsx", "utf8");
  assert.match(root, /Store-wide image-free mode/);
  assert.match(root, /img, picture, video, canvas/);
  assert.match(root, /background-image: none !important/);
  assert.ok(!root.includes('[style*="url("] { display: none'));
  assert.doesNotMatch(home, /cssUrl|imageUrl|backgroundImage|background-image/);
  assert.doesNotMatch(hero, /imageUrl|backgroundImage|url\(/);
  assert.equal(manifest.icons.length, 0);
  assert.match(restore, /restoration disabled/);
  assert.doesNotMatch(restore, /execFileSync|writeFileSync|DESIGN_COMMIT|\.webp|\.svg/);

  const publicFiles = await walk("public");
  const publicMedia = publicFiles.filter((file) => /\.(?:png|jpe?g|webp|gif|avif|ico|svg)$/i.test(file));
  assert.deepEqual(publicMedia, [], "public storefront must not ship image or icon files");

  const sourceFiles = await walk("src");
  const textFiles = [...publicFiles, ...sourceFiles].filter((file) =>
    /\.(?:ts|tsx|js|jsx|mjs|cjs|css|html|webmanifest)$/i.test(file),
  );
  const offenders = [];
  for (const file of textFiles) {
    const source = await readFile(file, "utf8");
    if (/<(?:img|motion\.img)\b[^>]*\b(?:src|srcSet)\s*=/is.test(source)) offenders.push(file);
    if (/<source\b[^>]*\bsrcSet\s*=/is.test(source)) offenders.push(file);
  }
  assert.deepEqual(
    [...new Set(offenders)],
    [],
    "image elements must not contain src/srcSet values that can trigger requests",
  );
});
