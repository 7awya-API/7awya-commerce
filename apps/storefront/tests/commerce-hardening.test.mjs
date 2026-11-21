import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve("src");
const read = (file) => readFile(path.join(root, file), "utf8");

test("USD is the settlement currency everywhere commerce defaults are defined", async () => {
  const [native, studio, adminProducts, context] = await Promise.all([
    read("lib/commerce/native-commerce.server.ts"),
    read("lib/api/commerce-studio.functions.ts"),
    read("routes/_authenticated/admin.products.tsx"),
    read("contexts/commerce-context.tsx"),
  ]);
  assert.match(native, /process\.env\.GT_COMMERCE_CURRENCY \|\| "USD"/);
  assert.doesNotMatch(native, /GT_COMMERCE_CURRENCY \|\| "OMR"/);
  assert.doesNotMatch(studio, /\.default\("OMR"\)/);
  assert.match(adminProducts, /currencyCode: "USD"/);
  assert.match(context, /useState\("USD"\)/);
  // Prices only convert after an explicit market choice, never from auto-detection.
  assert.match(context, /if \(!explicitMarket\) return null;/);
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

test("store policies exist in both languages and are linked from the footer and sitemap", async () => {
  const [policies, route, footer, sitemap] = await Promise.all([
    read("lib/content/store-policies.ts"),
    read("routes/policies.$page.tsx"),
    read("components/layout/site-footer.tsx"),
    readFile(path.resolve("public/sitemap.xml"), "utf8"),
  ]);
  for (const slug of ["privacy", "terms", "returns", "shipping", "faq"]) {
    assert.match(policies, new RegExp(`\\b${slug}: \\{`));
    assert.match(sitemap, new RegExp(`/policies/${slug}<`));
  }
  assert.match(route, /throw notFound\(\)/);
  assert.match(footer, /policyLinks\(/);
  assert.match(sitemap, /\/catalog\/beauty</);
  assert.match(sitemap, /\/catalog\/shoes</);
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
  const [logo, footer, header, mobile, brandMark] = await Promise.all([
    read("components/common/logo.tsx"),
    read("components/layout/site-footer.tsx"),
    read("components/layout/site-header.tsx"),
    read("components/commerce/mobile-delivery-header.tsx"),
    read("components/common/brand-mark.tsx"),
  ]);
  assert.match(logo, /aria-label="SUPER Store"/);
  assert.match(logo, /BrandMark/);
  assert.match(logo, /BrandWordmark/);
  assert.match(brandMark, /aria-hidden=\{title \? undefined : true\}/);
  assert.match(brandMark, /aria-hidden="true"/);
  assert.match(footer, /aria-label="SUPER Store"/);
  assert.match(footer, /BrandMark/);
  assert.match(footer, /BrandWordmark/);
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


test("catalog routes reject malformed template placeholders before querying products", async () => {
  const [categoryRoute, subcategoryRoute, slugModule] = await Promise.all([
    read("routes/catalog.$category.tsx"),
    read("routes/catalog.$category.$subcategory.tsx"),
    import(path.resolve("src/lib/commerce/catalog-slug.ts")),
  ]);

  assert.equal(slugModule.isValidCatalogSlug("electronics"), true);
  assert.equal(slugModule.isValidCatalogSlug("home-kitchen"), true);
  assert.equal(slugModule.isValidCatalogSlug("$category"), false);
  assert.equal(slugModule.isValidCatalogSlug("$subcategory"), false);
  assert.equal(slugModule.isValidCatalogSlug("%24category"), false);
  assert.match(categoryRoute, /if \(!isValidCatalogSlug\(params\.category\)\) throw notFound\(\)/);
  assert.match(subcategoryRoute, /!isValidCatalogSlug\(params\.category\)/);
  assert.match(subcategoryRoute, /!isValidCatalogSlug\(params\.subcategory\)/);
  assert.match(subcategoryRoute, /throw notFound\(\)/);
});


test("catalog SEO labels turn URL slugs into readable page titles", async () => {
  const slugModule = await import(path.resolve("src/lib/commerce/catalog-slug.ts"));
  assert.equal(slugModule.formatCatalogSlug("home-kitchen"), "Home Kitchen");
  assert.equal(slugModule.formatCatalogSlug("mobile-phones"), "Mobile Phones");
  assert.equal(slugModule.isValidCatalogSlug("home-kitchen"), true);
});


test("mobile home hero reserves fixed geometry and pauses auto-advance offscreen", async () => {
  const home = await read("components/home/mobile-reference-home.tsx");
  assert.match(home, /h-\[182px\] min-h-\[182px\]/);
  assert.match(home, /h-\[150px\] min-h-\[150px\]/);
  assert.match(home, /line-clamp-2 min-h-\[48px\]/);
  assert.match(home, /line-clamp-2 min-h-\[30px\]/);
  assert.match(home, /new IntersectionObserver/);
  assert.match(home, /isIntersecting && !document\.hidden/);
});


test("public catalog and product routes avoid the animation runtime for simple interactions", async () => {
  const [categories, product] = await Promise.all([
    read("components/commerce/mobile-reference-categories.tsx"),
    read("routes/product.$slug.tsx"),
  ]);
  assert.doesNotMatch(categories, /from ["']framer-motion["']/);
  assert.doesNotMatch(product, /from ["']framer-motion["']/);
  assert.match(categories, /active:scale-\[\.96\]/);
  assert.match(product, /active:scale-\[\.97\]/);
});
