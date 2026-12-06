import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const worker = JSON.parse(readFileSync("wrangler.jsonc", "utf8"));
const packageJson = JSON.parse(readFileSync("package.json", "utf8"));
const viteConfig = readFileSync("vite.config.ts", "utf8");
const pnpmWorkspace = readFileSync("pnpm-workspace.yaml", "utf8");

test("Cloudflare Worker entry and production identity are canonical", () => {
  assert.equal(worker.name, "garhy-market-store");
  assert.equal(worker.main, "@tanstack/react-start/server-entry");
  assert.equal(worker.vars.GARHY_DEPLOYMENT_ENV, "production");
  assert.equal(worker.vars.GT_RUNTIME_ENV, "production");
  assert.equal(worker.vars.GT_COMMERCE_CURRENCY, "OMR");
});

test("Worker Previews use fixture-only runtime settings", () => {
  assert.equal(worker.previews.vars.GARHY_DEPLOYMENT_ENV, "preview");
  assert.equal(worker.previews.vars.GT_RUNTIME_ENV, "preview");
  assert.equal(worker.previews.vars.GT_COMMERCE_FIXTURE_MODE, "1");
  assert.equal(worker.previews.vars.GT_COMMERCE_CURRENCY, "OMR");
  assert.equal("SUPABASE_SERVICE_ROLE_KEY" in worker.previews.vars, false);
});

test("Cloudflare Vite plugin replaces the Nitro adapter", () => {
  assert.ok(viteConfig.includes('from "@cloudflare/vite-plugin"'));
  assert.ok(viteConfig.includes('cloudflare({ viteEnvironment: { name: "ssr" } })'));
  assert.ok(!viteConfig.includes("nitro/vite"));
  assert.ok(!viteConfig.includes("NITRO_PRESET"));
  assert.equal("@cloudflare/vite-plugin" in packageJson.devDependencies, true);
  assert.equal("wrangler" in packageJson.devDependencies, true);
  assert.equal("nitro" in packageJson.devDependencies, false);
});


test("pnpm 10 permits Cloudflare Worker build-time install scripts", () => {
  assert.match(pnpmWorkspace, /allowBuilds:\s*\n\s+esbuild:\s*true/);
  assert.match(pnpmWorkspace, /allowBuilds:[\s\S]*?workerd:\s*true/);
});
