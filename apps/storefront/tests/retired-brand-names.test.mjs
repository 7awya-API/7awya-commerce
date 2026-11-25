import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import test from "node:test";

// lib/brand.ts is the single registry that is allowed to spell the retired names.
const REGISTRY = join("src", "lib", "brand.ts");
const RETIRED = [
  "GARHY Market",
  "GT Marketplace",
  "GARHY Store",
  "GARHYMarket",
  "SUPER Store",
  "SUPER STORE",
];

function collect(root) {
  const out = [];
  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const path = join(root, entry.name);
    if (entry.isDirectory()) out.push(...collect(path));
    else if (/\.(?:ts|tsx|js|jsx|mjs|css|json|html|md)$/.test(entry.name)) out.push(path);
  }
  return out;
}

test("brand registry exposes the Hawiya Store identity", () => {
  const registry = readFileSync(REGISTRY, "utf8");
  assert.match(registry, /STORE_NAME = "Hawiya Store"/);
  assert.match(registry, /ASSISTANT_NAME = "HANA Market"/);
  assert.match(registry, /STORE_PUBLISHER = "GARHY TECH"/);
  for (const name of RETIRED) assert.ok(registry.includes(`"${name}"`), `${name} must be registered`);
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

// The retired store name also survived inside a product label -- "SUPER Balance"
// and "رصيد SUPER" shipped as a route title and as visible account headings long
// after the store was renamed, because the list above only matches whole store
// names. The wallet chip customers actually see says "GARHY Balance", so these
// were stragglers, not a second brand. SUPER as a standalone word is retired in
// anything a customer can read; the super-mark / super-wordmark CSS classes are
// internal identifiers and stay.
test("the retired brand word never reaches a customer-visible string", () => {
  const files = [...collect("src"), join("public", "manifest.webmanifest")].filter(
    (file) => !file.endsWith(join("lib", "brand.ts")),
  );
  const offenders = [];
  for (const file of files) {
    const source = readFileSync(file, "utf8");
    source.split("\n").forEach((line, i) => {
      const stripped = line.replace(/super-(?:mark|wordmark)/g, "");
      if (/\bSUPER\b/.test(stripped)) offenders.push(`${file}:${i + 1} ${line.trim().slice(0, 90)}`);
    });
  }
  assert.deepEqual(offenders, [], `retired brand word still shipped:\n${offenders.join("\n")}`);
});
