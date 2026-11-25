import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const publicRoot = path.resolve("public");
const IMAGE_EXT = /\.(webp|png|jpe?g|gif|svg|ico|avif|bmp|tiff?)$/i;

async function walk(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await walk(full)));
    else out.push(path.relative(publicRoot, full));
  }
  return out;
}

test("the storefront ships no image files", async () => {
  const images = (await walk(publicRoot)).filter((f) => IMAGE_EXT.test(f));
  assert.deepEqual(
    images,
    [],
    `public/ must contain no image files, found: ${images.join(", ")}`,
  );
});

test("no source file loads a raster asset from disk", async () => {
  const [header, homeRoute, themeContract, root, auth] = await Promise.all([
    readFile(path.resolve("src/components/layout/site-header.tsx"), "utf8"),
    readFile(path.resolve("src/routes/index.tsx"), "utf8"),
    readFile(path.resolve("src/night-surface-contract.css"), "utf8"),
    readFile(path.resolve("src/routes/__root.tsx"), "utf8"),
    readFile(path.resolve("src/routes/auth.tsx"), "utf8"),
  ]);

  for (const source of [header, homeRoute]) {
    assert.doesNotMatch(source, /gt-mobile-header(?:-hd)?\.webp/);
    assert.doesNotMatch(source, /MOBILE_MASTHEAD_SRC_SET/);
  }
  assert.doesNotMatch(homeRoute, /imageSrcSet/);
  assert.doesNotMatch(themeContract, /url\("\/assets\/gt-mobile-header/);

  // Every reference must be to a generated route or an inline data URI,
  // never to a file under /assets or /brand.
  for (const source of [root, auth, header, homeRoute]) {
    assert.doesNotMatch(source, /["(]\/assets\/[^")]+\.(webp|png|jpe?g|svg|gif|ico)/);
    assert.doesNotMatch(source, /["(]\/brand\/[^")]+\.(webp|png|jpe?g|svg|gif|ico)/);
  }
});
