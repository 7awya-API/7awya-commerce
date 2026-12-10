import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve("src");
const read = (file) => readFile(path.join(root, file), "utf8");

test("GT Surface System exposes every reusable coded surface without raster backgrounds", async () => {
  const css = await read("gt-surface-system.css");
  for (const surface of [
    "aurora",
    "ice",
    "electric",
    "glass",
    "commerce",
    "sunset",
    "midnight",
    "agro",
    "automotive",
    "empty",
  ]) {
    assert.match(css, new RegExp(`\\.gt-surface-${surface}\\b`), `missing GT ${surface}`);
  }
  assert.match(css, /\[data-global-commerce-header\]/);
  assert.match(css, /data-gt-appearance="sunset"/);
  assert.match(css, /data-gt-appearance="night"/);
  assert.match(css, /repeating-linear-gradient/);
  assert.doesNotMatch(css, /url\([^)]*\.(?:png|jpe?g|webp|gif|avif)/i);
  assert.doesNotMatch(css, /getContext|WebGLRenderingContext|<canvas/i);
});

test("all canonical marketplace categories resolve to branded SVG scenes across every category rail", async () => {
  const [experience, visuals, discovery, mobileHome, zones, universe, mobileCategories, css] = await Promise.all([
    read("lib/commerce/market-experience.ts"),
    read("lib/commerce/category-visuals.ts"),
    read("components/home/gt-premium-discovery.tsx"),
    read("components/home/mobile-reference-home.tsx"),
    read("components/commerce/gt-growth-category-zones.tsx"),
    read("components/home/marketplace-universe.tsx"),
    read("components/commerce/mobile-reference-categories.tsx"),
    read("gt-surface-system.css"),
  ]);
  const keys = [...experience.matchAll(/^\s*\|\s*"([A-Za-z]+)"/gm)].map((match) => match[1]);
  assert.equal(keys.length, 33);
  for (const key of keys) {
    assert.ok(visuals.includes(`${key}: "/assets/category-scenes/`), `missing visual mapping: ${key}`);
  }

  const sceneNames = [...visuals.matchAll(/category-scenes\/([a-z-]+)\.svg/g)].map((match) => match[1]);
  const uniqueScenes = [...new Set(sceneNames)];
  assert.equal(uniqueScenes.length, keys.length, "every marketplace category must have its own unique 3D background scene");
  for (const scene of uniqueScenes) {
    const svg = await readFile(path.resolve("public/assets/category-scenes", `${scene}.svg`), "utf8");
    assert.match(svg, /<svg[\s\S]*<defs>[\s\S]*<g filter="url\(#shadow\)"/);
    assert.match(svg, /#2b784d/);
    assert.doesNotMatch(svg, /<text\b|(?:href|src)=["\']https?:\/\//i, "artwork contains no embedded copy or remote image dependencies");
  }

  assert.ok(discovery.includes("data-interest-key={key}"));
  assert.ok(discovery.includes("CATEGORY_VISUAL_ASSETS[key]"));
  assert.ok(mobileHome.includes("data-quick-category={visual}"));
  assert.ok(mobileHome.includes("CATEGORY_VISUAL_ASSETS[visual]"));
  assert.ok(zones.includes("data-growth-category-card={slug}"));
  assert.ok(zones.includes("CATEGORY_VISUAL_ASSETS[visual]"));
  assert.ok(universe.includes("CATEGORY_VISUAL_ASSETS[key]"));
  assert.ok(mobileCategories.includes("CATEGORY_VISUAL_ASSETS[visual]"));
  assert.doesNotMatch(mobileCategories, /framer-motion|<motion\\.|whileInView|whileTap/);
  assert.ok(css.includes(".gt-interest-card") && css.includes("var(--gt-category-scene"));
  assert.ok(css.includes("[data-growth-category-card]") && css.includes("var(--gt-category-scene"));
});

test("late-loaded brand stylesheet and commerce controls use Italian Classic green, white and red", async () => {
  const [brandCss, balance, delivery, searchHint, header] = await Promise.all([
    read("../public/assets/gt-brand.css"),
    read("components/commerce/gt-balance-chip.tsx"),
    read("components/commerce/mobile-delivery-header.tsx"),
    read("components/common/rotating-search-hint.tsx"),
    read("components/layout/site-header.tsx"),
  ]);
  assert.ok(brandCss.includes("--brand: #2b784d;"));
  assert.ok(brandCss.includes("--primary: #2b784d;"));
  assert.ok(!brandCss.includes("--brand: #0b57b7;"));
  assert.ok(!brandCss.includes("--primary: oklch(0.55 0.205 257);"));
  assert.ok(balance.includes("from-[#0d1911] via-[#173b26] to-[#2b784d]"));
  assert.ok(!balance.includes("#1769e0"));
  assert.ok(!balance.includes("border-blue-200"));
  assert.ok(!balance.includes("text-blue-100"));
  assert.ok(!balance.includes("rgba(23,105,224"));
  assert.ok(!delivery.includes("rgba(23,105,224"));
  assert.ok(!searchHint.includes("#1769e0"));
  assert.ok(!searchHint.includes("sky-300"));
  assert.ok(!header.includes("#07162d"));
  assert.ok(!header.includes("#1769e0"));
  assert.ok(!header.includes("border-blue-100"));
  assert.ok(!header.includes("rgba(23,105,224"));
});
test("static masthead, theme metadata and mobile hero stay on the approved Italian Classic identity", async () => {
  const [masthead, root, symbol, wordmark, surfaces, night] = await Promise.all([
    read("components/brand/living-masthead.tsx"),
    read("routes/__root.tsx"),
    read("../public/brand/hawiya-symbol.svg"),
    read("../public/assets/hawiya-wordmark.svg"),
    read("gt-surface-system.css"),
    read("night-surface-contract.css"),
  ]);
  assert.ok(masthead.includes("#2b784d") || masthead.includes("rgb(43 120 77"));
  assert.doesNotMatch(masthead, /#1769e0|#3df0ff|#ffd23f|#9fd2ff|#5aa2ff/);
  assert.match(masthead, /data-static-masthead/);
  assert.doesNotMatch(masthead, /@keyframes|animation:|setInterval|requestAnimationFrame|gt-live__sweep|gt-live__dots|gt-live__halo|gt-live__float/);
  assert.match(root, /theme-color.*#2b784d/);
  assert.doesNotMatch(root, /#1769e0|#0d2d68|#082a61|#0f56bd/);
  assert.match(symbol, /fill="#2b784d"/);
  assert.doesNotMatch(symbol, /#1769E0/);
  assert.match(wordmark, /#2b784d/);
  assert.ok(surfaces.includes("[data-home-auto-hero]"));
  assert.ok(surfaces.includes("#2b784d"));
  assert.ok(surfaces.includes("[data-home-hero-card].gt-hero-engineered"));
  assert.ok(surfaces.includes("#0d1911"));
  assert.doesNotMatch(night, /#082a61|#0f56bd|#79b8ff/);
});

test("HΛW¥A identity uses Italian green, white and red across marks, hero and shared controls", async () => {
  const [mark, hero, mobileHome, css] = await Promise.all([
    read("components/common/brand-mark.tsx"),
    read("components/home/hero.tsx"),
    read("components/home/mobile-reference-home.tsx"),
    read("gt-surface-system.css"),
  ]);
  assert.match(mark, /fill="#2b784d"/);
  assert.match(mark, /fill="#b84742"/);
  assert.doesNotMatch(mark, /#1769E0|#0C447C/);
  assert.match(hero, /data-brand-hero-stage/);
  assert.ok(css.includes("data-brand-hero-stage"));
  assert.ok(css.includes("/assets/category-scenes/world.svg"));
  assert.ok(css.includes("data-brand-side-card]:first-child"));
  assert.ok(css.includes("data-brand-side-card]:last-child"));
  assert.ok(css.includes("/assets/category-scenes/phones.svg"));
  assert.ok(css.includes("/assets/category-scenes/computers.svg"));
  assert.ok(css.includes("Normalize legacy hard-coded accent utilities"));
  assert.ok(css.includes("color: #2b784d !important"));
  assert.ok(mobileHome.includes('image: "/assets/banners/hawiya-gaming-hero.svg"'));
  assert.ok(mobileHome.includes('image: "/assets/banners/hawiya-smart-electronics-hero.svg"'));
  assert.ok(mobileHome.includes("data-home-hero-image"));
  assert.ok(!mobileHome.includes("glow:"));
});

test("category result pages render their own 3D scene on mobile and desktop", async () => {
  const [visuals, mobileResults, categoryRoute, css] = await Promise.all([
    read("lib/commerce/category-visuals.ts"),
    read("components/commerce/mobile-reference-results.tsx"),
    read("routes/catalog.$category.tsx"),
    read("gt-surface-system.css"),
  ]);
  assert.match(visuals, /export function getCategoryVisualKeyFromSlug/);
  assert.match(mobileResults, /data-mobile-category-results-hero=\{visualKey\}/);
  assert.match(mobileResults, /CATEGORY_VISUAL_ASSETS\[visualKey\]/);
  assert.match(categoryRoute, /data-category-page-hero=\{visualKey\}/);
  assert.match(categoryRoute, /CATEGORY_VISUAL_ASSETS\[visualKey\]/);
  assert.ok(css.includes(".mobile-category-results-hero,") && css.includes(".category-page-hero"));
  assert.match(css, /var\(--gt-category-scene, none\)/);
});

test("remaining storefront chrome and PWA metadata follow Italian Classic identity", async () => {
  const [hero, avatar, profile, rootRoute, manifestRaw, balance, discovery, header, delivery] =
    await Promise.all([
      read("components/home/hero.tsx"),
      read("components/common/customer-avatar.tsx"),
      read("routes/_authenticated/account.profile.tsx"),
      read("routes/__root.tsx"),
      read("../public/manifest.webmanifest"),
      read("components/commerce/gt-balance-chip.tsx"),
      read("components/home/gt-premium-discovery.tsx"),
      read("components/layout/site-header.tsx"),
      read("components/commerce/mobile-delivery-header.tsx"),
    ]);
  const manifest = JSON.parse(manifestRaw);
  const legacyPaletteTokens = [
    "#f26a21",
    "#ff8a45",
    "#ffb17f",
    "#1769e0",
    "#07162d",
    "rgba(242,106,33",
    "rgba(23,105,224",
    "bg-orange-",
    "text-orange-",
    "border-orange-",
    "bg-blue-",
    "text-blue-",
    "border-blue-",
  ];
  for (const source of [
    hero,
    avatar,
    profile,
    rootRoute,
    balance,
    discovery,
    header,
    delivery,
  ]) {
    for (const token of legacyPaletteTokens) {
      assert.equal(source.includes(token), false, `legacy palette token remains: ${token}`);
    }
  }
  assert.match(hero, /#2b784d/);
  assert.match(avatar, /#2b784d/);
  assert.match(profile, /#2b784d/);
  assert.match(rootRoute, /#c9dfce/);
  assert.equal(manifest.theme_color, "#2b784d");
  assert.equal(manifest.background_color, "#0d1911");
});

test("shopper-facing HΛW¥A surfaces never expose the retired GARHY TECH co-brand", async () => {
  const [categories, footer, universe] = await Promise.all([
    read("components/commerce/mobile-reference-categories.tsx"),
    read("components/layout/site-footer.tsx"),
    read("components/home/marketplace-universe.tsx"),
  ]);
  assert.match(categories, /HΛW¥A STORE/);
  assert.doesNotMatch(categories, /GARHY TECH/);
  assert.doesNotMatch(footer, /by GARHY TECH/);
  assert.match(footer, /HΛW¥A STORE · 34 Markets/);
  assert.ok(!universe.includes(">GT<"), "shopper category badges use HΛW¥A instead of GT");
  assert.match(universe, /HΛW¥A/);
});

test("dark-only Italian Classic styling is consistent across discovery, navigation, categories and HANA", async () => {
  const [universe, discovery, bottomNav, categories, hanaPanel] = await Promise.all([
    read("components/home/marketplace-universe.tsx"),
    read("components/home/gt-premium-discovery.tsx"),
    read("components/layout/mobile-bottom-nav.tsx"),
    read("components/commerce/mobile-reference-categories.tsx"),
    read("components/common/gt-bot-float.tsx"),
  ]);

  const legacyBlue = /#1769e0|#1d3f8f|#79b8ff|#9fd0ff|rgba\(23,105,224|border-cyan-accent|text-cyan-accent|bg-blue-50|active:bg-blue-50/;
  for (const source of [universe, discovery, bottomNav, categories, hanaPanel]) {
    assert.doesNotMatch(source, legacyBlue);
  }
  assert.match(universe, /bg-\[#2b784d\]/);
  assert.match(discovery, /text-\[#2b784d\]/);
  assert.match(bottomNav, /Package/);
  assert.match(bottomNav, /text-\[#2b784d\]/);
  assert.match(categories, /bg-background/);
  assert.match(categories, /bg-card/);
  assert.doesNotMatch(categories, /bg-\[#fffaf6\]|text-neutral-950|text-neutral-800/);
  assert.match(hanaPanel, /bg-card/);
  assert.match(hanaPanel, /bg-brand-soft\/45/);
  assert.match(hanaPanel, /text-brand/);
  assert.doesNotMatch(hanaPanel, /bg-white\b|bg-neutral-50|bg-neutral-100/);
});

test("mobile category and subcategory results page through the server catalog", async () => {
  const [mobile, category, subcategory] = await Promise.all([
    read("components/commerce/mobile-reference-results.tsx"),
    read("routes/catalog.$category.tsx"),
    read("routes/catalog.$category.$subcategory.tsx"),
  ]);

  assert.match(mobile, /getCatalogProducts/);
  assert.match(mobile, /offset: loadedProducts\.length/);
  assert.match(mobile, /loadedProducts\.length < total/);
  assert.match(mobile, /Load more/);
  assert.match(mobile, /role="alert"/);
  assert.match(mobile, /No products are currently listed/);
  assert.match(category, /total=\{data\?\.total/);
  assert.match(subcategory, /MobileReferenceResults/);
  assert.match(subcategory, /total=\{data\?\.total/);
});

test("desktop category results provide accessible sorting, data-backed filters and pagination", async () => {
  const [desktop, category, subcategory] = await Promise.all([
    read("components/commerce/desktop-catalog-results.tsx"),
    read("routes/catalog.$category.tsx"),
    read("routes/catalog.$category.$subcategory.tsx"),
  ]);

  assert.match(desktop, /data-desktop-catalog-results/);
  assert.match(desktop, /getCatalogProducts/);
  assert.match(desktop, /offset: loadedProducts\.length/);
  assert.match(desktop, /aria-pressed=\{active\}/);
  assert.match(desktop, /free_shipping/);
  assert.match(desktop, /fast_delivery/);
  assert.match(desktop, /compare_at_price/);
  assert.match(desktop, /rating/);
  assert.match(desktop, /brand_name/);
  assert.match(desktop, /role="alert"/);
  assert.match(desktop, /min-h-11/);
  assert.match(category, /DesktopCatalogResults/);
  assert.match(subcategory, /DesktopCatalogResults/);
});

test("public brand and offers navigation resolves to catalog-backed pages", async () => {
  const [brands, offers, catalogApi, header] = await Promise.all([
    read("routes/brands.tsx"),
    read("routes/offers.tsx"),
    read("lib/api/catalog.functions.ts"),
    read("components/layout/site-header.tsx"),
  ]);

  assert.ok(header.includes('to="/brands"'));
  assert.ok(header.includes('to="/offers"'));
  assert.ok(brands.includes("getCatalogBrands()"));
  assert.ok(brands.includes("brands.map"));
  assert.ok(brands.includes("brand.logo_url"));
  assert.ok(brands.includes('to="/search"'));
  assert.match(offers, /getCatalogOffers/);
  assert.match(offers, /ProductGrid/);
  assert.match(catalogApi, /offersOnly: true/);
  assert.match(catalogApi, /compare_at_price !== null/);
  assert.match(brands, /No brands are listed yet/);
  assert.match(offers, /No current offers/);
});

test("cart avoids client-side coupon math and exposes accessible BOXY controls", async () => {
  const [cartPage, cartDrawer] = await Promise.all([
    read("routes/cart.tsx"),
    read("components/commerce/cart-drawer.tsx"),
  ]);

  for (const source of [cartPage, cartDrawer]) {
    assert.doesNotMatch(source, /couponCode|applyCoupon|setApplied|const discount|const total/);
    assert.doesNotMatch(source, /ui\.cart\.total|\bInvalid code\b|كود غير صالح/);
  }

  assert.match(cartPage, /يُحسب عند الدفع|At checkout/);
  assert.match(cartDrawer, /atCheckout/);
  assert.doesNotMatch(cartPage, /#1769e0|rgba\(23,105,224/);
  assert.match(cartPage, /bg-brand/);
  assert.match(cartPage, /h-11 w-11/);
  assert.match(cartDrawer, /BOXY™/);
  assert.match(cartDrawer, /Package/);
  assert.match(cartDrawer, /aria-labelledby="boxy-cart-title"/);
  assert.match(cartDrawer, /aria-modal="true"/);
  assert.match(cartDrawer, /h-11 w-11/);
  assert.match(cartDrawer, /data-cart-product-image/);
});

test("continuous motion stays scoped while every rail preserves native vertical page scrolling", async () => {
  const [discovery, productRail] = await Promise.all([
    read("components/home/gt-premium-discovery.tsx"),
    read("components/commerce/mobile-reference-rail.tsx"),
  ]);

  assert.match(discovery, /data-continuous-interest-rail/);
  assert.match(discovery, /data-continuous-campaign-rail/);
  assert.match(discovery, /useContinuousRail\(24, arabic\)/);
  assert.match(discovery, /useContinuousRail\(20, arabic\)/);
  assert.match(discovery, /\[0, 1\]\.map\(\(copy\)/);
  assert.match(discovery, /data-continuous-copy/);
  assert.match(discovery, /window\.requestAnimationFrame/);
  assert.match(discovery, /onPointerDown: beginInteraction/);
  assert.doesNotMatch(discovery, /onTouchStart: beginInteraction/);
  assert.match(discovery, /touchAction: "auto"/);
  assert.match(discovery, /data-page-scroll-safe/);
  assert.match(discovery, /interacting\.current/);
  assert.match(discovery, /railMotionState = "reduced"/);
  assert.match(discovery, /railLoopCount/);
  assert.match(discovery, /dir="ltr"/);
  assert.doesNotMatch(
    discovery,
    /data-continuous-product-rail|ProductMotionRail|useContinuousRail\(18/,
  );
  assert.doesNotMatch(discovery, /setInterval/);
  assert.doesNotMatch(discovery, /Chevron|ArrowLeft|ArrowRight/);
  assert.doesNotMatch(discovery, /preventDefault/);

  assert.match(productRail, /data-reference-commerce-rail-track/);
  assert.match(productRail, /overflow-x-auto/);
  assert.match(productRail, /touchAction: "pan-x pan-y"/);
  assert.match(productRail, /data-page-scroll-safe/);
  assert.match(productRail, /overscroll-x-contain/);
  assert.doesNotMatch(productRail, /className="[^"]*touch-pan-x/);
  assert.doesNotMatch(productRail, /preventDefault/);
  assert.doesNotMatch(productRail, /requestAnimationFrame|setInterval|useContinuousRail/);
});

test("agriculture, irrigation, cars and automotive parts live in the central source", async () => {
  const [experience, growth, universe] = await Promise.all([
    read("lib/commerce/market-experience.ts"),
    read("lib/commerce/growth-categories.ts"),
    read("components/home/marketplace-universe.tsx"),
  ]);
  for (const key of [
    "agriculturalSeeds",
    "agriculturalPesticides",
    "agriculturalMachinery",
    "irrigationEquipment",
    "automotive",
    "automotiveParts",
  ]) {
    assert.match(experience, new RegExp(`\\| "${key}"`), `missing typed key ${key}`);
    assert.match(experience, new RegExp(`"${key}"`), `missing central key ${key}`);
    assert.match(universe, new RegExp(`${key}:`), `missing MarketplaceUniverse icon ${key}`);
  }
  assert.match(growth, /only when verified data is available/);
});

test("automotive verification claims require a complete evidence record", async () => {
  const [verification, catalog, nativeCommerce, productCard] = await Promise.all([
    read("lib/commerce/automotive-verification.ts"),
    read("lib/api/catalog.functions.ts"),
    read("lib/commerce/native-commerce.server.ts"),
    read("components/commerce/product-card.tsx"),
  ]);
  assert.match(verification, /sourceReference/);
  assert.match(verification, /verifiedAt/);
  assert.match(verification, /verifiedBy/);
  assert.match(verification, /if \(!hasVerifiableEvidence\(evidence\)\) return null/);
  assert.match(catalog, /automotive_verification: AutomotiveVerificationEvidence \| null/);
  assert.match(
    nativeCommerce,
    /automotive_verification: null/,
    "isolated GARHY QA products must never synthesize automotive verification evidence",
  );
  assert.match(productCard, /getAutomotiveVerificationClaim/);
  assert.match(productCard, /data-automotive-verification/);
});

test("hero and product rails reserve every vertical geometry slot", async () => {
  const [css, mobileCard, desktopCard, rails] = await Promise.all([
    read("gt-surface-system.css"),
    read("components/commerce/mobile-reference-product-card.tsx"),
    read("components/commerce/product-card.tsx"),
    read("components/home/merchandising-rails.tsx"),
  ]);
  assert.match(css, /\[data-home-hero-card\][\s\S]*height: 174px/);
  assert.match(css, /\[data-reference-product-card\][\s\S]*height: 286px/);
  assert.match(css, /\[data-reference-product-card\] > div:first-child[\s\S]*height: 170px/);
  assert.match(css, /grid-template-rows: 32px 22px 16px 18px/);
  assert.match(css, /\[data-product-rail-item\][\s\S]*height: 448px/);
  for (const slot of ["title", "price", "rating", "metadata"]) {
    assert.match(mobileCard, new RegExp(`data-product-${slot}-slot`));
    assert.match(desktopCard, new RegExp(`data-product-${slot}-slot`));
  }
  assert.match(rails, /data-product-rail-item/);
  assert.match(mobileCard, /data-coded-product-placeholder/);
  assert.match(desktopCard, /data-coded-product-placeholder/);
});

test("empty cart is responsive, theme-aware coded SVG on mobile and desktop", async () => {
  const [mobileCart, illustration, desktopCart, css] = await Promise.all([
    read("components/commerce/mobile-reference-empty-cart.tsx"),
    read("components/commerce/gt-empty-cart-illustration.tsx"),
    read("routes/cart.tsx"),
    read("gt-surface-system.css"),
  ]);
  assert.match(mobileCart, /GTEmptyCartIllustration/);
  assert.match(desktopCart, /data-desktop-empty-cart/);
  assert.match(desktopCart, /GTEmptyCartIllustration/);
  assert.match(illustration, /<svg/);
  assert.match(illustration, /role="img"/);
  assert.match(illustration, /useId/);
  assert.match(illustration, /data-coded-cart-illustration/);
  assert.match(illustration, /var\(--gt-cart-blue\)/);
  assert.match(css, /--gt-cart-blue:/);
  assert.match(css, /data-gt-appearance="sunset"[\s\S]*--gt-cart-blue:/);
  assert.match(css, /data-gt-appearance="night"[\s\S]*--gt-cart-blue:/);
  assert.doesNotMatch(illustration, /<img|backgroundImage|https?:\/\//i);
  assert.doesNotMatch(illustration, /\.(?:png|jpe?g|webp|gif|avif)/i);
});

test("appearance is locked to the HΛW¥A dark-only storefront contract", async () => {
  const providers = await read("components/providers.tsx");
  const toggle = await read("components/common/theme-toggle.tsx");
  assert.match(providers, /defaultTheme="night"/);
  assert.match(providers, /forcedTheme="night"/);
  assert.match(providers, /themes=\{\["night"\]\}/);
  assert.match(providers, /const mode = "night" as const/);
  assert.match(providers, /root\.style\.removeProperty\(property\)/);
  assert.match(toggle, /dark-only storefront/);
  assert.match(toggle, /return null/);
  assert.doesNotMatch(providers, /sunset:|defaultTheme="day"|themes=\{\["day"/);
});
