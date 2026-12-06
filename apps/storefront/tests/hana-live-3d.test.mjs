import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (relativePath) => readFile(path.resolve(relativePath), "utf8");

test("HANA live 3D avatar remains progressive, self-contained and accessible", async () => {
  const [element, wrapper, route, panel, mobileNav] = await Promise.all([
    read("src/components/hana/hana-avatar-3d-element.js"),
    read("src/components/hana/hana-avatar-3d.tsx"),
    read("src/routes/_authenticated/hana.tsx"),
    read("src/components/common/gt-bot-float.tsx"),
    read("src/components/layout/mobile-bottom-nav.tsx"),
  ]);

  assert.match(element, /getContext\("webgl"/);
  assert.match(element, /customElements\.define\(TAG,\s*HanaAvatar3D\)/);
  assert.match(element, /IntersectionObserver/);
  assert.match(element, /\["state",\s*"static"\]/);
  assert.match(element, /staticMode/);
  assert.match(element, /ResizeObserver/);
  assert.match(element, /prefers-reduced-motion/);
  assert.match(element, /\["idle",\s*"think",\s*"listen",\s*"speak"\]/);
  assert.doesNotMatch(element, /https?:\/\/|fetch\(|XMLHttpRequest|eval\(/);
  assert.match(wrapper, /HanaBadge/);
  assert.match(wrapper, /data-ready|HanaBadge/);
  assert.match(wrapper, /MutationObserver/);
  assert.match(wrapper, /staticMode/);
  assert.match(route, /<HanaAvatar3D/);
  assert.match(route, /askHanaStore/);
  assert.doesNotMatch(route, /<HanaBadge|<HanaFace/);
  assert.match(panel, /<HanaAvatar3D/);
  assert.match(mobileNav, /<HanaAvatar3D size=\{50\} staticMode/);
  assert.doesNotMatch(mobileNav, /HanaBadge/);
});

test("store assistant authentication, rate limit and server-only backend stay unchanged", async () => {
  const service = await read("src/lib/api/hana-store.functions.ts");
  assert.match(
    service,
    /createRateLimit\(\{\s*name:\s*"hana-store-chat",\s*limit:\s*20,\s*windowMs:\s*10\s*\*\s*60_000,\s*\}\)/,
  );
  assert.match(service, /middleware\(\[hanaStoreRateLimit, requireSupabaseAuth\]\)/);
  assert.match(service, /process\.env\.HANA_AI_BACKEND_URL/);
  assert.doesNotMatch(service, /VITE_.*HANA|import\.meta\.env.*HANA/);
});
