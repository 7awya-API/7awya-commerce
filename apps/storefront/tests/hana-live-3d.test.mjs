import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const read = (relativePath) => readFile(path.resolve(relativePath), "utf8");

test("HANA live 3D avatar remains progressive, self-contained and accessible", async () => {
  const [element, wrapper, route, panel] = await Promise.all([
    read("src/components/hana/hana-avatar-3d-element.ts"),
    read("src/components/hana/hana-avatar-3d.tsx"),
    read("src/routes/_authenticated/hana.tsx"),
    read("src/components/common/gt-bot-float.tsx"),
  ]);

  assert.match(element, /getContext\("webgl"/);
  assert.match(element, /customElements\.define\(TAG,HanaAvatar3D\)/);
  assert.match(element, /IntersectionObserver/);
  assert.match(element, /ResizeObserver/);
  assert.match(element, /prefers-reduced-motion/);
  assert.match(element, /"idle","think","listen","speak"/);
  assert.doesNotMatch(element, /https?:\/\/|fetch\(|XMLHttpRequest|eval\(/);
  assert.match(wrapper, /HanaBadge/);
  assert.match(wrapper, /data-ready|HanaBadge/);
  assert.match(route, /<HanaAvatar3D/);
  assert.match(route, /askHanaStore/);
  assert.doesNotMatch(route, /<HanaBadge|<HanaFace/);
  assert.match(panel, /<HanaAvatar3D/);
});

test("store assistant authentication, rate limit and server-only backend stay unchanged", async () => {
  const service = await read("src/lib/api/hana-store.functions.ts");
  assert.match(service, /createRateLimit\(\{ name: "hana-store-chat", limit: 20, windowMs: 10 \* 60_000 \}\)/);
  assert.match(service, /middleware\(\[hanaStoreRateLimit, requireSupabaseAuth\]\)/);
  assert.match(service, /process\.env\.HANA_AI_BACKEND_URL/);
  assert.doesNotMatch(service, /VITE_.*HANA|import\.meta\.env.*HANA/);
});
