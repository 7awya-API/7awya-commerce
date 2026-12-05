import assert from "node:assert/strict";
import { access, readFile, readdir, stat } from "node:fs/promises";
import { resolve } from "node:path";

const output = resolve("dist");
const workerEntry = resolve(output, "_worker.js", "index.js");
const routesFile = resolve(output, "_routes.json");

async function requireFile(path, label) {
  try {
    await access(path);
    const info = await stat(path);
    assert.ok(info.isFile() && info.size > 0, `${label} must be a non-empty file: ${path}`);
  } catch (error) {
    throw new Error(
      `Cloudflare Pages output is incomplete: missing ${label} at ${path}. ` +
        "Check NITRO_PRESET=cloudflare_pages and the Pages build output directory (dist).",
      { cause: error },
    );
  }
}

await requireFile(workerEntry, "Nitro Pages Worker entry");
await requireFile(routesFile, "Cloudflare Pages routes manifest");

let routes;
try {
  routes = JSON.parse(await readFile(routesFile, "utf8"));
} catch (error) {
  throw new Error("Cloudflare Pages _routes.json is not valid JSON.", { cause: error });
}

assert.equal(routes.version, 1, "Cloudflare Pages routes manifest version must be 1");
assert.ok(Array.isArray(routes.include), "Cloudflare Pages routes manifest must include an include array");
assert.ok(Array.isArray(routes.exclude), "Cloudflare Pages routes manifest must include an exclude array");

const outputEntries = await readdir(output);
assert.ok(outputEntries.length > 2, "Cloudflare Pages dist directory must contain the Worker and public assets");

console.log("Cloudflare Pages output verified:");
console.log("- dist/_worker.js/index.js");
console.log("- dist/_routes.json");
console.log(`- ${outputEntries.length} top-level output entries`);
