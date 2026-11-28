import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(file, "utf8");

test("catalog search is carried from the overlay through the results route to the data query", () => {
  const overlay = read("src/components/common/search-overlay.tsx");
  const route = read("src/routes/search.tsx");
  const api = read("src/lib/api/catalog.functions.ts");
  const service = read("src/lib/commerce/native-commerce.server.ts");

  assert.match(overlay, /navigate\(\{ to: "\/search", search: \{ q \} \}\)/);
  assert.match(route, /validateSearch:[\s\S]*?q: typeof search\.q === "string"/);
  assert.match(route, /loaderDeps: \\(\\{ search \\}\\) =>/);
  assert.match(route, /data: \\{ search: deps\\.q/);
  assert.match(route, /<ProductGrid products=\{loadedProducts\} emptySlots=\{0\} \/>/);
  assert.match(route, /offset: loadedProducts\.length/);
  assert.match(api, /search: z\.string\(\)\.trim\(\)\.max\(120\)\.optional\(\)/);
  assert.match(api, /searchTerm: data\.search/);
  assert.match(service, /params\.or =/);
  assert.match(service, /title_ar\.ilike/);
  assert.match(service, /title_en\.ilike/);
  assert.match(service, /brand_name\.ilike/);
});

test("search matching also works with local catalog fixtures", () => {
  const service = read("src/lib/commerce/native-commerce.server.ts");
  assert.match(service, /const needle = searchTerm\.toLocaleLowerCase\(\)/);
  assert.match(service, /row\.title_ar, row\.title_en, row\.brand_name/);
  assert.match(service, /\.includes\(needle\)/);
});
