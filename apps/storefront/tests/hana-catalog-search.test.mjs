import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
import ts from "typescript";

import { assertPreviewSupabaseUrlIsIsolated } from "../src/integrations/supabase/preview-isolation.ts";

const require = createRequire(import.meta.url);
const testRequire = (specifier) => {
  if (specifier === "../../integrations/supabase/preview-isolation.ts") {
    return { assertPreviewSupabaseUrlIsIsolated };
  }
  return require(specifier);
};

test("HANA catalog retrieval discovers a published product beyond the first page", async () => {
  const source = await readFile(path.resolve("src/lib/commerce/native-commerce.server.ts"), "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
  }).outputText;
  const module = { exports: {} };
  new Function("require", "module", "exports", compiled)(testRequire, module, module.exports);
  const { searchNativeProducts } = module.exports;

  const rows = Array.from({ length: 130 }, (_, index) => ({
    id: index + 1,
    slug: `catalog-item-${index + 1}`,
    title_ar: `منتج ${index + 1}`,
    title_en: index === 120 ? "Beyond Hundred Camera" : `Generic item ${index + 1}`,
    brand_name: null,
    price: index % 2 === 0 ? 20 : 40,
    compare_at_price: null,
    primary_image_url: "",
    gallery_urls: [],
    rating_average: 0,
    review_count: 0,
    badge: null,
    free_shipping: false,
    fast_delivery: false,
    stock_quantity: 1,
    requires_shipping: true,
    currency_code: "OMR",
    description_ar: null,
    description_en: null,
  }));

  const previousFetch = globalThis.fetch;
  const previousUrl = process.env.SUPABASE_URL;
  const previousKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const previousFixture = process.env.GT_COMMERCE_FIXTURE_MODE;
  let queriedEntireCatalog = false;
  try {
    process.env.SUPABASE_URL = "https://example.invalid";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-only-placeholder";
    delete process.env.GT_COMMERCE_FIXTURE_MODE;
    globalThis.fetch = async (input) => {
      const url = new URL(String(input));
      assert.equal(url.pathname, "/rest/v1/commerce_products");
      const filter = url.searchParams.get("or");
      const intersection = url.searchParams.get("and");
      queriedEntireCatalog ||= Boolean(`${filter || ""}${intersection || ""}`.includes("beyond"));
      assert.equal(url.searchParams.get("status"), "eq.active");
      assert.equal(url.searchParams.get("is_active"), "eq.true");
      const priceFilter = url.searchParams.get("price");
      if (priceFilter) {
        assert.equal(priceFilter, "lte.25");
        assert.equal(filter, null);
        assert.equal(intersection, null);
      }
      const matches = (row, expression) =>
        [...expression.matchAll(/([a-z_]+)\.ilike\.([^,()]+)/g)].some(([, field, pattern]) => {
          const text = String(row[field] || "").toLocaleLowerCase();
          return pattern.startsWith("*") ? text.includes(pattern.slice(1, -1)) : text === pattern;
        });
      const selected = rows.filter((row) => {
        if (priceFilter && row.price > 25) return false;
        if (filter && !matches(row, filter)) return false;
        if (
          intersection &&
          ![...intersection.matchAll(/or\(([^)]+)\)/g)].every(([, expression]) =>
            matches(row, expression),
          )
        )
          return false;
        return true;
      });
      return new Response(
        JSON.stringify(selected.slice(0, Number(url.searchParams.get("limit")))),
        {
          status: 200,
          headers: { "Content-Type": "application/json" },
        },
      );
    };

    const results = await searchNativeProducts("Beyond Hundred");
    assert.equal(queriedEntireCatalog, true);
    assert.deepEqual(
      results.map((product) => product.slug),
      ["catalog-item-121"],
    );

    const budgetResults = await searchNativeProducts("under 25", { maxPrice: 25 });
    assert.equal(budgetResults.length, 65);
    assert.ok(budgetResults.every((product) => product.price <= 25));
  } finally {
    globalThis.fetch = previousFetch;
    if (previousUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = previousUrl;
    if (previousKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = previousKey;
    if (previousFixture === undefined) delete process.env.GT_COMMERCE_FIXTURE_MODE;
    else process.env.GT_COMMERCE_FIXTURE_MODE = previousFixture;
  }
});
