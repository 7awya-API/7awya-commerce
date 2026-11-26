import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import test from "node:test";

// lib/brand.ts is the single registry that is allowed to spell the retired names.
const REGISTRY = join("src", "lib", "brand.ts");
const RETIRED = ["SUPER Store", "SUPERSTORE", "GARHY Market", "GT Marketplace", "GARHY Store", "GARHYMarket", "HΛWYΛ $TO₹€", "HΛWYΛ"];

function collect(root) {
  const out = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) out.push(...collect(path));
    else if (/\.(?:ts|tsx|js|jsx|mjs|css|json|html|md)$/.test(entry.name)) out.push(path);
  }
  return out;
}

test("brand registry exposes the approved HΛW¥Λ × GΛRH¥ TΞCH identity", () => {
  const registry = readFileSync(REGISTRY, "utf8");
  assert.ok(registry.includes('STORE_NAME = "HΛW¥Λ"'));
  assert.ok(registry.includes('STORE_DISPLAY_NAME = `${STORE_NAME} × ${STORE_PUBLISHER}`'));
  assert.match(registry, /ASSISTANT_NAME = "HANA Market"/);
  assert.match(registry, /STORE_PUBLISHER = "GΛRH¥ TΞCH"/);
  for (const name of RETIRED) assert.ok(registry.includes(name), `${name} must be registered`);
});

test("retired store names never reach shipped storefront code or the manifest", () => {
  const files = [...collect("src"), join("public", "manifest.webmanifest")].filter(
    (file) => file.split(sep).join("/") !== REGISTRY.split(sep).join("/"),
  );
  const offenders = [];
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const name of RETIRED) {
      if (source.includes(name)) offenders.push(`${relative(".", file)} -> ${name}`);
    }
  }
  assert.deepEqual(offenders, []);
});

test("HANA Market never names the underlying model vendor to shoppers", () => {
  const prompt = readFileSync(join("src", "lib", "api", "hana-store.functions.ts"), "utf8");
  assert.match(prompt, /You are HANA Market/);
  assert.match(prompt, /Never name the underlying AI model/);
  for (const file of [
    join("src", "components", "common", "gt-bot-float.tsx"),
    join("src", "routes", "_authenticated", "hana.tsx"),
  ]) {
    assert.doesNotMatch(readFileSync(file, "utf8"), /OpenAI|ChatGPT|GPT-\d/i, file);
  }
});
