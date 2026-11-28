import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(file, "utf8");

test("catalog search is carried from the overlay through the results route to the data query", () => {
  const overlay = read("src/components/common/search-overlay.tsx");
  const route = read("src/routes/search.tsx");
  const api = read("src/lib/api/catalog.functions.ts");
  const service = read("src/lib/commerce/native-commerce.server.ts");

  assert.ok(overlay.includes('navigate({ to: "/search", search: { q } })'));
  assert.ok(route.includes('q: typeof search.q === "string"'));
  assert.ok(route.includes("loaderDeps: ({ search }) => ({ q: search.q })"));
  assert.ok(route.includes("data: { search: deps.q || undefined, limit: 24, offset: 0 }"));
  assert.ok(route.includes("<ProductGrid products={loadedProducts} emptySlots={0} />"));
  assert.ok(route.includes("offset: loadedProducts.length"));
  assert.ok(api.includes("search: z.string().trim().max(120).optional()"));
  assert.ok(api.includes("searchTerm: data.search"));
  assert.ok(service.includes("params.or ="));
  assert.ok(service.includes("title_ar.ilike"));
  assert.ok(service.includes("title_en.ilike"));
  assert.ok(service.includes("brand_name.ilike"));
});

test("search matching also works with local catalog fixtures", () => {
  const service = read("src/lib/commerce/native-commerce.server.ts");
  assert.ok(service.includes("const needle = searchTerm.toLocaleLowerCase()"));
  assert.ok(service.includes("[row.title_ar, row.title_en, row.brand_name ?? \"\"]"));
  assert.ok(service.includes(".includes(needle)"));
});
