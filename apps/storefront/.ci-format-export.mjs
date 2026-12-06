import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const files = [
  "src/components/commerce/gt-growth-category-zones.tsx",
  "src/components/commerce/mobile-reference-categories.tsx",
  "src/components/home/gt-premium-discovery.tsx",
  "src/components/home/marketplace-universe.tsx",
  "src/components/home/mobile-reference-home.tsx",
  "src/gt-surface-system.css"
];
const result = spawnSync("pnpm", ["exec", "prettier", "--write", ...files], { stdio: "inherit" });
if (result.error) throw result.error;
if (result.status !== 0) process.exit(result.status ?? 1);

for (const file of files) {
  const encoded = readFileSync(file).toString("base64");
  for (let offset = 0; offset < encoded.length; offset += 1800) {
    console.log(`FMT_RESULT|${file}|${offset}|${encoded.slice(offset, offset + 1800)}`);
  }
  console.log(`FMT_END|${file}|${encoded.length}`);
}
