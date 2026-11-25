// Copies the exact font subsets the storefront serves out of their pinned npm
// packages into public/fonts, naming each file after a digest of its own bytes.
//
// The digest is what makes `cache-control: immutable` on /fonts/** honest: a
// URL under that rule can never serve different bytes, because different bytes
// produce a different URL. Nothing is downloaded at build time; provenance is a
// version in package.json, and tests/brand-typography.test.mjs re-checks every
// served file against its package and against its own digest on each CI run.
//
// Subsets are chosen by measured glyph coverage, not by guesswork:
//   - latin only. The latin-ext subset exists here solely for the currency marks
//     U+20AE / U+20B9 / U+20BF, which appear only inside the wordmark, and the
//     wordmark ships as outlined vector paths.
//   - Plus Jakarta Sans has no greek subset at all, so U+039B / U+039E cannot be
//     live text in the display face under any configuration.
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, unlink, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const OUT = new URL("../public/fonts/", import.meta.url);

const FILES = [
  "@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2",
  "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  "@fontsource/tajawal/files/tajawal-arabic-400-normal.woff2",
  "@fontsource/tajawal/files/tajawal-arabic-500-normal.woff2",
  "@fontsource/tajawal/files/tajawal-arabic-700-normal.woff2",
  "@fontsource/tajawal/files/tajawal-arabic-800-normal.woff2",
];

export function digestName(base, bytes) {
  const hash = createHash("sha256").update(bytes).digest("hex").slice(0, 8);
  return base.replace(/\.woff2$/, `.${hash}.woff2`);
}

await mkdir(OUT, { recursive: true });
const written = new Set();
let total = 0;

for (const spec of FILES) {
  const cut = spec.indexOf("/", spec.startsWith("@") ? spec.indexOf("/") + 1 : 0);
  const pkg = spec.slice(0, cut);
  const rel = spec.slice(cut + 1);
  const bytes = await readFile(join(dirname(require.resolve(`${pkg}/package.json`)), rel));
  const name = digestName(rel.split("/").pop(), bytes);
  await writeFile(new URL(name, OUT), bytes);
  written.add(name);
  total += bytes.length;
  console.log(`[fonts] ${name.padEnd(56)} ${String(bytes.length).padStart(7)} B`);
}

for (const stale of await readdir(OUT)) {
  if (!written.has(stale)) {
    await unlink(new URL(stale, OUT));
    console.log(`[fonts] removed stale ${stale}`);
  }
}

console.log(`[fonts] ${written.size} files, ${total} B total`);
console.log("\nReference these from src/styles.css and the preload hints in __root.tsx:");
for (const name of written) console.log(`  /fonts/${name}`);
