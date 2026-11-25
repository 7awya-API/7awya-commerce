// `pnpm run ci` calls this before building. The storefront ships no image files
// at all -- tests/brand-media.test.mjs fails the build if one appears -- so
// there is no artwork left to restore. What it does restore is the brand's
// typography: the font subsets are not committed as binaries, they are copied
// out of pinned npm packages by scripts/sync-fonts.mjs. Nothing is downloaded.
import { spawnSync } from "node:child_process";

console.log("[brand-assets] storefront ships no image files; restoring fonts instead");
const run = spawnSync(process.execPath, [new URL("sync-fonts.mjs", import.meta.url).pathname], {
  stdio: "inherit",
});
process.exit(run.status ?? 1);
