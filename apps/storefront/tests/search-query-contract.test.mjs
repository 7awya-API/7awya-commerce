import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(file, "utf8");

test("catalog search carries the query from the overlay into a validated server query", () => {
  const overlay = read("src/components/common/search-overlay.tsx");
  const route = read("src/routes/search.tsx");
  const api = read("src/lib/api/catalog.functions.ts");
  const service = read("src/lib/commerce/native-commerce.server.ts");

  assert.match(overlay, /navigate\\(\\{\\s*to:\\s*"\\/search",\\s*search:\\s*\\{\\s*q, page:\\s*1\\s*\\}\\s*\\}\\)/);
  assert.match(route, /validateSearch:/);\n  assert.match(route, /page: Number\\.isInteger\\(requestedPage\\)/);
  assert.match(route, /loaderDeps: \\(\\{ search \\}\\) => \\(\\{ q: search\\.q, page: search\\.page \\}\\)/);
  assert.match(route, /offset: \\(deps\\.page - 1\\) \\* PAGE_SIZE/);
  assert.match(route, /<ProductGrid products=\\{products\\} emptySlots=\\{0\\} \\/>/);
  assert.match(route, /search: \\{ q, page: nextPage \\}/);
  assert.match(api, /search: z\.string\(\)\.trim\(\)\.max\(120\)\.optional\(\)/);
  assert.match(api, /searchTerm: data\.search/);
  assert.match(service, /params\.or = \[/);
  assert.match(service, /title_ar\.ilike/);
  assert.match(service, /title_en\.ilike/);
  assert.match(service, /brand_name\.ilike/);
  assert.match(service, /searchTerm\.toLocaleLowerCase\(\)/);
});

test("search query sanitization excludes PostgREST grammar and wildcard characters", () => {
  const service = read("src/lib/commerce/native-commerce.server.ts");
  const slash = String.fromCharCode(92);
  assert.ok(service.includes(`.replace(/[^${slash}p{L}${slash}p{M}${slash}p{N}${slash}s-]/gu, " ")`));
  assert.ok(service.includes(`.replace(/${slash}s+/g, " ")`));
  assert.match(service, /\.slice\(0, 120\)/);
  assert.match(service, /\.includes\(needle\)/);
});
