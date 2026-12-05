import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import test from "node:test";

const REGISTRY = join("src", "lib", "brand.ts");
const RETIRED = ["GARHY Market", "GT Marketplace", "GARHY Store", "GARHYMarket"];
const RETIRED_VISIBLE_NAME = ["SUPER", "Store"].join(" ");
const LEGACY_HAWIYA_NAME = ["Hawiya", "Store"].join(" ");

function collect(root) {
  const out = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) out.push(...collect(path));
    else if (/\.(?:ts|tsx|js|jsx|mjs|css|json|html|md|svg)$/.test(entry.name)) out.push(path);
  }
  return out;
}

test("brand registry exposes the canonical HΛW¥Λ STORE identity", () => {
  const registry = readFileSync(REGISTRY, "utf8");
  assert.match(registry, /STORE_NAME = "HΛW¥Λ"/);
  assert.match(registry, /STORE_DISPLAY_NAME = "HΛW¥Λ STORE"/);
  assert.match(registry, /ASSISTANT_NAME = "HANA Market"/);
  assert.match(registry, /STORE_PUBLISHER = "GΛ₹H¥ TΞCH"/);
  for (const name of RETIRED) assert.ok(registry.includes(`"${name}"`), `${name} must be registered`);
});

test("retired storefront names never reach source, assets, tests or the manifest", () => {
  const files = [
    ...collect("src"),
    ...collect("public"),
    ...collect("tests"),
  ].filter((file) => {
    const normalized = file.split(sep).join("/");
    return normalized !== REGISTRY.split(sep).join("/") && normalized !== join("tests", "retired-brand-names.test.mjs").split(sep).join("/");
  });
  const offenders = [];
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    for (const name of RETIRED) {
      if (source.includes(name)) offenders.push(`${relative(".", file)} -> ${name}`);
    }
    if (source.includes(RETIRED_VISIBLE_NAME)) offenders.push(`${relative(".", file)} -> retired storefront brand`);
    if (source.includes(LEGACY_HAWIYA_NAME)) offenders.push(`${relative(".", file)} -> legacy Hawiya display name`);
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
