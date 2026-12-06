import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(file, "utf8");

test("catalog search carries query and pagination through a validated server query", () => {
  const overlay = read("src/components/common/search-overlay.tsx");
  const bot = read("src/components/common/gt-bot-float.tsx");
  const route = read("src/routes/search.tsx");
  const brands = read("src/routes/brands.tsx");
  const api = read("src/lib/api/catalog.functions.ts");
  const service = read("src/lib/commerce/native-commerce.server.ts");

  assert.ok(overlay.includes('navigate({ to: "/search", search: { q, page: 1 } })'));
  assert.ok(bot.includes('search={{ q: "", page: 1 }}'));
  assert.ok(brands.includes("search={{ q: brand.name, page: 1 }}"));
  assert.ok(route.includes("validateSearch:"));
  assert.ok(route.includes("page: Number.isInteger(requestedPage)"));
  assert.ok(route.includes("loaderDeps: ({ search }) => ({ q: search.q, page: search.page })"));
  assert.ok(route.includes("offset: (deps.page - 1) * PAGE_SIZE"));
  assert.ok(route.includes("<ProductGrid products={products} emptySlots={0} />"));
  assert.ok(route.includes("search: { q, page: nextPage }"));
  assert.ok(api.includes("search: z.string().trim().max(120).optional()"));
  assert.ok(api.includes("searchTerm: data.search"));
  assert.ok(service.includes("params.or = ["));
  assert.ok(service.includes("title_ar.ilike"));
  assert.ok(service.includes("title_en.ilike"));
  assert.ok(service.includes("brand_name.ilike"));
});

test("search query sanitization excludes PostgREST grammar and wildcard characters", () => {
  const service = read("src/lib/commerce/native-commerce.server.ts");
  const slash = String.fromCharCode(92);

  assert.ok(
    service.includes(
      ".replace(/[^" +
        slash +
        "p{L}" +
        slash +
        "p{M}" +
        slash +
        "p{N}" +
        slash +
        "s-]/gu, \" \")",
    ),
  );
  assert.ok(service.includes(".replace(/" + slash + "s+/g, \" \")"));
  assert.ok(service.includes(".slice(0, 120)"));
  assert.ok(service.includes(".includes(needle)"));
});
