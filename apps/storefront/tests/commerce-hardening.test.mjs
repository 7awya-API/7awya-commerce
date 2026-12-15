import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve("src");
const read = (file) => readFile(path.join(root, file), "utf8");

test("USD is the settlement currency everywhere commerce defaults are defined", async () => {
  const [native, studio, adminProducts, context, marketCurrency] = await Promise.all([
    read("lib/commerce/native-commerce.server.ts"),
    read("lib/api/commerce-studio.functions.ts"),
    read("routes/_authenticated/admin.products.tsx"),
    read("contexts/commerce-context.tsx"),
    read("lib/commerce/market-currency.ts"),
  ]);
  assert.match(native, /process\.env\.GT_COMMERCE_CURRENCY \|\| "USD"/);
  assert.doesNotMatch(native, /GT_COMMERCE_CURRENCY \|\| "OMR"/);
  assert.doesNotMatch(studio, /\.default\("OMR"\)/);
  assert.match(adminProducts, /currencyCode: "USD"/);
  assert.match(context, /useState\("USD"\)/);
  // Settlement remains USD while the selected market controls display currency.
  assert.doesNotMatch(context, /explicitMarket/);
  assert.match(context, /getMarketFromEdge/);
  assert.match(marketCurrency, /if \(settlement === market\) return 1;/);
});

test("QA fixture mode fails closed on every host, not only Vercel", async () => {
  const native = await read("lib/commerce/native-commerce.server.ts");
  assert.match(native, /GT_RUNTIME_ENV/);
  assert.match(native, /CF_PAGES_BRANCH/);
  assert.match(
    native,
    /FIXTURE_ALLOWED_RUNTIMES = new Set\(\["preview", "development", "test"\]\)/,
  );
  assert.match(native, /return "production";\n\}/, "unknown runtimes must resolve to production");
  assert.doesNotMatch(native, /enabled && process\.env\.VERCEL_ENV === "production"/);
});

test("database and provider error text never reaches shoppers", async () => {
  const native = await read("lib/commerce/native-commerce.server.ts");
  assert.match(native, /class CommerceError extends Error/);
  assert.match(native, /new CommerceError\("COMMERCE_UNAVAILABLE"\)/);
  assert.doesNotMatch(
    native,
    /throw new Error\(`\$\{action\} failed \(\$\{response\.status\}\)\$\{suffix\}`\)/,
  );
});

test("commerce error codes map to localized shopper messages", async () => {
  const { commerceErrorCode, commerceErrorMessage } = await import(
    path.resolve("src/lib/commerce/commerce-errors.ts")
  );
  assert.equal(
    commerceErrorCode(new Error("GARHY_COMMERCE:INSUFFICIENT_STOCK")),
    "INSUFFICIENT_STOCK",
  );
  assert.equal(commerceErrorCode(new Error("Too many requests. Please slow down")), "RATE_LIMITED");
  assert.equal(
    commerceErrorCode(new Error('relation "commerce_x" does not exist')),
    "COMMERCE_UNAVAILABLE",
  );
  assert.match(commerceErrorMessage(new Error("GARHY_COMMERCE:CART_EMPTY"), "ar"), /السلة فارغة/);
  assert.match(
    commerceErrorMessage(new Error("GARHY_COMMERCE:CART_EMPTY"), "en"),
    /cart is empty/i,
  );
  assert.doesNotMatch(commerceErrorMessage(new Error("SQL secret detail"), "en"), /SQL/);
});

test("pagination reports the real catalog total from PostgREST", async () => {
  const native = await read("lib/commerce/native-commerce.server.ts");
  assert.match(native, /Prefer: "count=exact"/);
  assert.match(native, /content-range/);
  assert.match(native, /total: total \?\? offset \+ rows\.length/);
});

test("cart, shipping and payment data are bilingual", async () => {
  const [native, cart, payments, checkout, context] = await Promise.all([
    read("lib/commerce/native-commerce.server.ts"),
    read("lib/api/cart.functions.ts"),
    read("lib/api/payment-methods.functions.ts"),
    read("routes/checkout.tsx"),
    read("contexts/commerce-context.tsx"),
  ]);
  assert.match(native, /name: ar \? product\.title_ar : product\.title_en/);
  assert.match(native, /name: ar \? rate\.name_ar : rate\.name_en/);
  assert.match(native, /title: ar \? row\.title_ar : row\.title_en/);
  assert.match(cart, /localeSchema = z\.enum\(\["ar", "en"\]\)\.default\("ar"\)/);
  assert.match(payments, /listNativePaymentMethods\(data\.locale\)/);
  assert.match(checkout, /locale: commerceLocale/);
  assert.match(context, /i18n\.on\("languageChanged"/);
});

test("cart mutations and checkout are rate limited with spoof-resistant client IPs", async () => {
  const [limits, cart, checkout] = await Promise.all([
    read("lib/rate-limit.ts"),
    read("lib/api/cart.functions.ts"),
    read("lib/api/checkout.functions.ts"),
  ]);
  assert.match(limits, /export const checkoutRateLimit/);
  assert.match(limits, /export const cartMutationRateLimit/);
  assert.ok(
    limits.indexOf('headers.get("cf-connecting-ip")') <
      limits.indexOf('headers.get("x-forwarded-for")'),
    "edge-set client IP must win over client-controlled x-forwarded-for",
  );
  assert.equal((cart.match(/\.middleware\(\[cartMutationRateLimit\]\)/g) || []).length, 6);
  assert.match(checkout, /\.middleware\(\[checkoutRateLimit\]\)/);
});

test("order confirmation is escaped, bilingual and never re-sent on idempotent replay", async () => {
  const source = await read("lib/commerce/order-notifications.server.ts");
  assert.match(source, /if \(input\.order\.idempotentReplay\) return/);
  assert.match(source, /RESEND_API_KEY/);
  const { renderOrderConfirmation } = await import(
    path.resolve("src/lib/commerce/order-notifications.server.ts")
  );
  const ar = renderOrderConfirmation({
    orderNumber: 1001,
    customerName: "<script>alert(1)</script>",
    totalLabel: "$25.00",
    cashOnDelivery: true,
    locale: "ar",
    ordersUrl: "https://store.garhy.tech/account/orders",
  });
  assert.match(ar.subject, /#1001/);
  assert.match(ar.html, /dir="rtl"/);
  assert.doesNotMatch(ar.html, /<script>/);
  assert.match(ar.html, /الدفع عند الاستلام/);
  const en = renderOrderConfirmation({
    orderNumber: 7,
    customerName: "Sara",
    totalLabel: null,
    cashOnDelivery: false,
    locale: "en",
    ordersUrl: "https://store.garhy.tech/account/orders",
  });
  assert.match(en.html, /dir="ltr"/);
  assert.match(en.text, /View my orders/);
});

test("Arabic storefront copy is Simplified MSA with no regional dialect", async () => {
  const experience = await read("lib/commerce/market-experience.ts");
  for (const dialect of [
    "بيكون",
    "قاعدين",
    "راح ",
    "وايد",
    "ديال",
    "غادي",
    "رانا",
    "باش ",
    "رح ",
    "عم نجهّز",
    "تاع ",
    "متاع ",
  ]) {
    assert.ok(!experience.includes(dialect), `dialect phrase found: ${dialect}`);
  }
});

test("store policies exist in both languages and are linked from the footer and dynamic sitemap route", async () => {
  const [policies, route, footer, sitemapRoute] = await Promise.all([
    read("lib/content/store-policies.ts"),
    read("routes/policies.$page.tsx"),
    read("components/layout/site-footer.tsx"),
    read("routes/sitemap[.]xml.ts"),
  ]);
  for (const slug of ["privacy", "terms", "returns", "shipping", "faq"]) {
    assert.match(policies, new RegExp(`\\b${slug}: \\{`));
    assert.match(sitemapRoute, new RegExp(`/policies/${slug}`));
  }
  assert.match(route, /throw notFound\(\)/);
  assert.match(footer, /policyLinks\(/);
});

test("shopper-facing pages no longer describe the retired WooCommerce runtime", async () => {
  for (const file of [
    "routes/catalog.$category.tsx",
    "routes/catalog.$category.$subcategory.tsx",
    "routes/_authenticated/admin.brands.tsx",
    "routes/_authenticated/admin.categories.tsx",
    "routes/_authenticated/admin.flash-deals.tsx",
    "components/commerce/country-switcher.tsx",
    "lib/platform-projects.ts",
  ]) {
    assert.doesNotMatch(await read(file), /WooCommerce/, file);
  }
});

test("brand marks are not announced twice to assistive technology", async () => {
  const [logo, footer, header, mobile, mark] = await Promise.all([
    read("components/common/logo.tsx"),
    read("components/layout/site-footer.tsx"),
    read("components/layout/site-header.tsx"),
    read("components/commerce/mobile-delivery-header.tsx"),
    read("components/common/brand-mark.tsx"),
  ]);

  // The brand marks are inline SVG. They must stay decorative unless a title is passed,
  // so the mark itself never contributes a second accessible name.
  assert.match(mark, /aria-hidden=\{title \? undefined : true\}/);
  assert.match(mark, /focusable="false"/);
  assert.match(
    mark,
    /export function BrandWordmark[\s\S]*?aria-hidden="true"[\s\S]*?focusable="false"/,
  );

  // Every brand link announces exactly one name, supplied by the link, and renders the
  // marks decoratively (no title prop) with zero network image requests.
  for (const [name, source] of [
    ["components/common/logo.tsx", logo],
    ["components/layout/site-footer.tsx", footer],
  ]) {
    assert.match(source, /aria-label="[^"]+"/, name);
    assert.doesNotMatch(source, /<BrandMark[^>]*\stitle=/, name);
    assert.doesNotMatch(source, /<BrandWordmark[^>]*\stitle=/, name);
    assert.doesNotMatch(source, /<img\b/, name);
  }

  assert.match(header, /<span\s+aria-hidden="true"\s+className="ms-3 hidden rounded-full/);
  assert.match(mobile, /<span\s+aria-hidden="true"\s+className="rounded-full bg-brand-soft/);
});

test("product currency is forced to the settlement currency on the server", async () => {
  const studio = await read("lib/api/commerce-studio.functions.ts");
  assert.match(studio, /currency_code: settlementCurrency\(\)/);
  assert.doesNotMatch(studio, /currency_code: data\.currencyCode/);
});

test("page titles do not repeat the store name", async () => {
  for (const file of [
    "routes/catalog.index.tsx",
    "routes/catalog.$category.tsx",
    "routes/catalog.$category.$subcategory.tsx",
  ]) {
    assert.doesNotMatch(await read(file), /GARHY Market by GARHY Market/, file);
  }
});

test("shopper controls are labelled in the active language", async () => {
  const [header, drawer, gallery] = await Promise.all([
    read("components/layout/site-header.tsx"),
    read("components/commerce/cart-drawer.tsx"),
    read("components/commerce/product-gallery.tsx"),
  ]);
  assert.doesNotMatch(header, /aria-label="Notifications"/);
  assert.doesNotMatch(drawer, /aria-label="Close"/);
  assert.doesNotMatch(gallery, /aria-label="Close"/);
});
