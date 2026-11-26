import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (relativePath) =>
  readFile(path.resolve("src", relativePath), "utf8");

test("storefront motion lock disables decorative motion and keeps only the slow category ticker", async () => {
  const [styles, vite, home, discovery, root, motionRuntime, sharedMotion] = await Promise.all([
    read("styles.css"),
    read("../vite.config.ts"),
    read("components/home/mobile-reference-home.tsx"),
    read("components/home/gt-premium-discovery.tsx"),
    read("routes/__root.tsx"),
    read("components/motion/static-runtime.tsx"),
    read("components/motion/index.tsx"),
  ]);

  assert.match(styles, /animation:\s*none\s*!important/);
  assert.match(styles, /transition:\s*none\s*!important/);
  assert.match(styles, /scroll-behavior:\s*auto\s*!important/);
  assert.doesNotMatch(styles, /@import\s+["']tw-animate-css["']/);

  assert.match(vite, /"framer-motion":\s*fileURLToPath/);
  assert.match(vite, /static-runtime\.tsx/);
  assert.doesNotMatch(vite, /name:\s*["']animation["']/);
  assert.doesNotMatch(sharedMotion, /from\s+["']framer-motion["']/);
  assert.doesNotMatch(motionRuntime, /whileInView|whileHover|whileTap|transition:/);

  assert.doesNotMatch(home, /setInterval|setTimeout|data-auto-advance-ms/);
  assert.match(home, /onTouchEnd=\{handleTouchEnd\}/);
  assert.match(discovery, /useContinuousRail\(14, arabic\)/);

  const campaignStart = discovery.indexOf("function CampaignRail(");
  const premiumStart = discovery.indexOf("export function GTPremiumDiscovery(");
  assert.ok(campaignStart >= 0 && premiumStart > campaignStart);
  const campaignRail = discovery.slice(campaignStart, premiumStart);
  assert.doesNotMatch(campaignRail, /useContinuousRail|requestAnimationFrame|setInterval/);
  assert.match(campaignRail, /overflow-x-auto/);

  assert.doesNotMatch(root, /store-route-transition|store-route-enter/);
});
