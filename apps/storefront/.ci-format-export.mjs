import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = [
  "src/components/brand/living-masthead.tsx",
  "src/components/commerce/cart-hero-artwork.tsx",
  "src/components/commerce/mobile-reference-results.tsx",
  "src/components/commerce/product-gallery.tsx",
  "src/components/common/brand-mark.tsx",
  "src/components/hana/hana-avatar-3d-element.ts",
  "src/components/hana/hana-avatar-3d.tsx",
  "src/components/hana/hana-face.tsx",
  "src/components/layout/mobile-bottom-nav.tsx",
  "src/lib/api/hana-store.functions.ts",
  "src/lib/brand-taglines.ts",
  "src/night-surface-contract.css",
  "src/routes/__root.tsx",
  "src/routes/_authenticated/hana.tsx",
  "src/routes/auth.tsx",
  "src/routes/checkout.tsx",
  "src/routes/product.$slug.tsx",
  "tests/retired-brand-names.test.mjs"
];
const format = spawnSync("pnpm", ["exec", "prettier", "--write", ...files], {
  stdio: "inherit",
});
if (format.error) throw format.error;
if (format.status !== 0) process.exit(format.status ?? 1);

for (const file of files) {
  const encoded = readFileSync(file).toString("base64");
  for (let offset = 0; offset < encoded.length; offset += 2400) {
    console.log(`FMT_RESULT|${file}|${offset}|${encoded.slice(offset, offset + 2400)}`);
  }
  console.log(`FMT_END|${file}|${encoded.length}`);
}
