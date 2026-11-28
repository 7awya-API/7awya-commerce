import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const read = (file) => readFileSync(file, "utf8");

test("dedicated storefront pages exist and are connected to global navigation", () => {
  const offers = read("src/routes/offers.tsx");
  const brands = read("src/routes/brands.tsx");
  const boxy = read("src/routes/boxy.tsx");
  const header = read("src/components/layout/site-header.tsx");
  const footer = read("src/components/layout/site-footer.tsx");

  assert.ok(offers.includes('createFileRoute("/offers")'));
  assert.ok(offers.includes("getCatalogOffers"));
  assert.ok(offers.includes("loadMore"));
  assert.ok(brands.includes('createFileRoute("/brands")'));
  assert.ok(brands.includes("getCatalogBrands"));
  assert.ok(brands.includes('to="/search"'));
  assert.ok(boxy.includes('createFileRoute("/boxy")'));
  assert.ok(boxy.includes('to: "/cart"'));
  assert.ok(header.includes('to="/offers"'));
  assert.ok(header.includes('to="/brands"'));
  assert.ok(footer.includes('to="/offers"'));
  assert.ok(footer.includes('to="/brands"'));
});

test("official social icons point only to the owner's Facebook and Instagram accounts", () => {
  const auth = read("src/routes/auth.tsx");
  const footer = read("src/components/layout/site-footer.tsx");
  const instagram = "https://www.instagram.com/7awya.store?knvt=MTlham43M250YjlsZw==";
  const facebook = "https://facebook.com/HAWYA.STORE";

  assert.ok(auth.includes(instagram));
  assert.ok(auth.includes(facebook));
  assert.ok(footer.includes(instagram));
  assert.ok(footer.includes(facebook));
  assert.ok(!auth.toLowerCase().includes("linkedin"));
  assert.ok(!footer.toLowerCase().includes("linkedin"));
});

test("page paths share the canonical store origin and public sitemaps expose current pages", () => {
  const root = read("src/routes/__root.tsx");
  const sitemap = read("public/sitemap.xml");
  const robots = read("public/robots.txt");
  const productSitemap = read("src/routes/sitemap-products[.]xml.ts");
  const catalogApi = read("src/lib/api/catalog.functions.ts");
  const commerce = read("src/lib/commerce/native-commerce.server.ts");
  const productGrid = read("src/components/commerce/product-grid.tsx");

  assert.ok(root.includes('const canonicalOrigin = "https://store.garhy.tech"'));
  assert.ok(root.includes("canonicalForPath(pathname)"));
  assert.ok(sitemap.includes("https://store.garhy.tech/offers"));
  assert.ok(sitemap.includes("https://store.garhy.tech/brands"));
  assert.ok(robots.includes("https://store.garhy.tech/sitemap-products.xml"));
  assert.ok(productSitemap.includes('createFileRoute("/sitemap-products.xml")'));
  assert.ok(productSitemap.includes("/product/"));
  assert.ok(productSitemap.includes("application/xml"));
  assert.ok(catalogApi.includes("offersOnly: true"));
  assert.ok(catalogApi.includes("nextOffset"));
  assert.ok(commerce.includes('params.compare_at_price = "not.is.null"'));
  assert.ok(productGrid.includes("xl:grid-cols-5"));
});
