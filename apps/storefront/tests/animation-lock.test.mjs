import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (relativePath) => readFile(path.resolve("src", relativePath), "utf8");

test("storefront keeps motion limited to approved interactions and slow category/campaign tickers", async () => {
  const [styles, vite, home, discovery, root, motionRuntime, sharedMotion] = await Promise.all([
    read("styles.css"),
    read("../vite.config.ts"),
    read("components/home/mobile-reference-home.tsx"),
    read("components/home/gt-premium-discovery.tsx"),
    read("routes/__root.tsx"),
    read("components/motion/static-runtime.tsx"),
    read("components/motion/index.tsx"),
  ]);

  assert.doesNotMatch(styles, /@keyframes\s+shimmer/);
  assert.match(styles, /\.shimmer\s*\{[\s\S]*?animation:\s*none;/);
  assert.doesNotMatch(styles, /animation:\s*shimmer/);
  assert.match(styles, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  assert.match(styles, /animation-duration:\s*0\.01ms\s*!important/);
  assert.match(styles, /transition-duration:\s*0\.01ms\s*!important/);
  assert.match(styles, /scroll-behavior:\s*auto\s*!important/);
  assert.doesNotMatch(styles, /@import\s+["']tw-animate-css["']/);

  assert.match(vite, /"framer-motion":\s*fileURLToPath/);
  assert.match(vite, /static-runtime\.tsx/);
  assert.doesNotMatch(vite, /name:\s*["']animation["']/);
  assert.doesNotMatch(sharedMotion, /from\s+["']framer-motion["']/);
  assert.match(motionRuntime, /MOTION_ONLY_PROPS/);

  assert.doesNotMatch(home, /setInterval|setTimeout|data-auto-advance-ms/);
  assert.match(home, /onTouchEnd=\{handleTouchEnd\}/);
  assert.match(discovery, /useContinuousRail\(10, arabic\)/);
  assert.match(discovery, /useContinuousRail\(8, arabic\)/);
  assert.match(discovery, /data-continuous-interest-rail/);
  assert.match(discovery, /data-continuous-campaign-rail/);
  assert.match(discovery, /data-auto-scroll-speed="10"/);
  assert.match(discovery, /data-auto-scroll-speed="8"/);
  assert.match(discovery, /prefers-reduced-motion: reduce/);
  assert.match(discovery, /onPointerDown: beginInteraction/);
  assert.match(discovery, /onWheel:/);
  assert.match(discovery, /gt-continuous-viewport overflow-x-auto/);

  const campaignStart = discovery.indexOf("function CampaignRail(");
  const premiumStart = discovery.indexOf("export function GTPremiumDiscovery(");
  assert.ok(campaignStart >= 0 && premiumStart > campaignStart);
  const campaignRail = discovery.slice(campaignStart, premiumStart);
  assert.match(campaignRail, /data-continuous-campaign-rail/);
  assert.match(campaignRail, /data-continuous-copy/);
  assert.match(campaignRail, /category:/);
  assert.doesNotMatch(campaignRail, /requestAnimationFrame|setInterval/);

  assert.doesNotMatch(root, /store-route-transition|store-route-enter/);
});
