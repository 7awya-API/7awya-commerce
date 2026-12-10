import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(file, "utf8");

test("brand directory is populated from the native commerce catalog", () => {
  const api = read("src/lib/api/catalog.functions.ts");
  const route = read("src/routes/brands.tsx");

  assert.ok(api.includes("getCatalogBrands = createServerFn"));
  assert.ok(api.includes("commerce.listNativeBrands()"));
  assert.ok(route.includes("loader: () => getCatalogBrands()"));
  assert.ok(route.includes('to="/search"'));
  assert.ok(route.includes("search={{ q: brand.name, page: 1 }}"));
  assert.ok(route.includes("No brands are listed yet"));
});

test("offers directory shows only real catalog discounts and advances across raw result pages", () => {
  const api = read("src/lib/api/catalog.functions.ts");
  const service = read("src/lib/commerce/native-commerce.server.ts");
  const route = read("src/routes/offers.tsx");

  assert.ok(api.includes("getCatalogOffers = createServerFn"));
  assert.ok(api.includes("offersOnly: true"));
  assert.ok(api.includes("product.compare_at_price > product.price"));
  assert.ok(api.includes("nextOffset: data.offset + catalog.products.length"));
  assert.ok(service.includes("offersOnly?: boolean"));
  assert.ok(service.includes("row.compare_at_price > row.price"));
  assert.ok(service.includes('params.compare_at_price = "not.is.null"'));
  assert.ok(route.includes("getCatalogOffers({ data: { limit: 24, offset: 0 } })"));
  assert.ok(route.includes("nextOffset >= total"));
  assert.ok(route.includes("No current offers"));
});

test("header and footer navigation use dedicated discovery destinations", () => {
  const header = read("src/components/layout/site-header.tsx");
  const footer = read("src/components/layout/site-footer.tsx");

  assert.ok(header.includes('to="/offers"'));
  assert.ok(header.includes('to="/brands"'));
  assert.ok(footer.includes('FooterLink to="/offers"'));
  assert.ok(footer.includes('FooterLink to="/brands"'));
});
