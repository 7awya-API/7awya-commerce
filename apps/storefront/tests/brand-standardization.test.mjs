import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import test from "node:test";

const LAMBDA = "\u039B";
const OLD_NAMES = [
  ["GARHY", "AI"], ["GARHY", "Ai"], ["Garhy", "AI"],
  ["HANA", "AI"], ["HANA", "Ai"], ["Hana", "AI"], ["Hana", "Ai"],
].map(([first, second]) => first + " " + second);
const EXTENSIONS = /\.(?:ts|tsx|js|jsx|mjs|cjs|css|html|json|md|svg|webmanifest|ya?ml|toml)$/i;

function collect(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const file = path.join(directory, entry.name);
    return entry.isDirectory() ? collect(file) : EXTENSIONS.test(entry.name) ? [file] : [];
  });
}

test("the canonical AI brand registry uses the exact Lambda-based names", () => {
  const registry = readFileSync("src/lib/brand.ts", "utf8");
  assert.match(registry, /AI_PLATFORM_NAME = "GΛRHY Λi"/);
  assert.match(registry, /AI_TEAM_NAME = "HΛNΛ Λi"/);
  const platform = registry.match(/AI_PLATFORM_NAME = "([^"]+)"/)?.[1];
  const team = registry.match(/AI_TEAM_NAME = "([^"]+)"/)?.[1];
  assert.ok(platform && team);
  assert.equal(platform.codePointAt(1), LAMBDA.codePointAt(0));
  assert.equal(platform.codePointAt(6), LAMBDA.codePointAt(0));
  assert.equal(team.codePointAt(1), LAMBDA.codePointAt(0));
  assert.equal(team.codePointAt(3), LAMBDA.codePointAt(0));
  assert.equal(team.codePointAt(5), LAMBDA.codePointAt(0));
});

test("storefront exposes the exact HΛW¥Λ × GΛRH¥ TΞCH co-brand lockup", () => {
  const registry = readFileSync("src/lib/brand.ts", "utf8");
  assert.ok(registry.includes('STORE_NAME = "HΛW¥Λ"'));
  assert.ok(registry.includes('STORE_PUBLISHER = "GΛRH¥ TΞCH"'));
  assert.ok(registry.includes('STORE_DISPLAY_NAME = `${STORE_NAME} × ${STORE_PUBLISHER}`'));
});

test("legacy AI brand spellings do not occur across shipped code, docs, config or tests", () => {
  const roots = [
    "src",
    "public",
    "tests",
    "../../docs",
    "../../config",
    "../../scripts",
    "../../tests",
  ].map((directory) => path.resolve(directory));
  const files = [...new Set(roots.flatMap((directory) => collect(directory)))];
  const offenders = [];
  for (const file of files) {
    const content = readFileSync(file, "utf8");
    for (const oldName of OLD_NAMES) {
      if (content.includes(oldName)) offenders.push(path.relative(process.cwd(), file) + " -> " + oldName);
    }
  }
  assert.deepEqual(offenders, []);
});
