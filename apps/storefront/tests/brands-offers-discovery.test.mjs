import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(file, "utf8");

test("brand directory is populated from the native commerce catalog", () => {
  const api = read("src/lib/api/catalog.functions.ts");
  const route = read("src/routes/brands.tsx");

  assert.match(api, /getCatalogBrands = createServerFn/);
  assert.match(api, /commerce\.listNativeBrands\(\)/);
  assert.match(route, /loader: \(\) => getCatalogBrands\(\)/);
  assert.match(route, /to="\/search"/);
  assert.match(route, /search=\{\{ q: brand\.name \}\}/);
  assert.match(route, /No brands are listed yet/);
});

test("offers directory shows only real catalog discounts and advances across raw result pages", () => {
  const api = read("src/lib/api/catalog.functions.ts");
  const service = read("src/lib/commerce/native-commerce.server.ts");
  const route = read("src/routes/offers.tsx");

  assert.match(api, /getCatalogOffers = createServerFn/);
  assert.match(api, /offersOnly: true/);
  assert.match(api, /product\.compare_at_price > product\.price/);
  assert.match(api, /nextOffset: data\.offset \+ catalog\.products\.length/);
  assert.match(service, /offersOnly\?: boolean/);
  assert.match(service, /row\.compare_at_price > row\.price/);
  assert.match(service, /params\.compare_at_price = "not\.is\.null"/);
  assert.match(route, /getCatalogOffers\(\{ data: \{ limit: 24, offset: 0 \} \}\)/);
  assert.match(route, /nextOffset >= total/);
  assert.match(route, /No current offers/);
});

test("footer navigation uses dedicated discovery destinations", () => {
  const footer = read("src/components/layout/site-footer.tsx");
  assert.match(footer, /FooterLink to="\/offers"/);
  assert.match(footer, /FooterLink to="\/brands"/);
});
