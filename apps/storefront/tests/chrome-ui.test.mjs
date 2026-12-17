import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");
const source = (relativePath) => readFile(path.join(srcRoot, relativePath), "utf8");

const CANONICAL_MARKET_CODES = [
  "SA",
  "AE",
  "EG",
  "KW",
  "QA",
  "OM",
  "BH",
  "MA",
  "DZ",
  "TN",
  "TR",
  "IT",
  "FR",
  "GB",
  "SE",
  "CZ",
  "CH",
  "CA",
  "US",
  "CN",
  "JP",
  "KR",
  "MY",
  "TW",
];

const CARD_ARROW_ICON =
  /\b(?:ChevronLeft|ChevronRight|ArrowLeft|ArrowRight|ArrowUpLeft|ArrowUpRight|ArrowDownLeft|ArrowDownRight)\b/;

test("mobile commerce chrome follows the approved marketplace flows without copying third-party branding", async () => {
  const [
    header,
    deliveryHeader,
    countrySwitcher,
    bottomNav,
    mobileHome,
    mobileCategories,
    results,
    mobileProductCard,
    rail,
    cart,
    auth,
    markets,
    phoneCodes,
    desktopProductCard,
    desktopHero,
    desktopCategories,
    merchandisingRails,
    projectsShowcase,
    marketplaceUniverse,
    themeToggle,
    providers,
  ] = await Promise.all([
    source("components/layout/site-header.tsx"),
    source("components/commerce/mobile-delivery-header.tsx"),
    source("components/commerce/country-switcher.tsx"),
    source("components/layout/mobile-bottom-nav.tsx"),
    source("components/home/mobile-reference-home.tsx"),
    source("components/commerce/mobile-reference-categories.tsx"),
    source("components/commerce/mobile-reference-results.tsx"),
    source("components/commerce/mobile-reference-product-card.tsx"),
    source("components/commerce/mobile-reference-rail.tsx"),
    source("routes/cart.tsx"),
    source("routes/auth.tsx"),
    source("lib/commerce/markets.ts"),
    source("lib/commerce/phone-country-codes.ts"),
    source("components/commerce/product-card.tsx"),
    source("components/home/hero.tsx"),
    source("components/home/categories.tsx"),
    source("components/home/merchandising-rails.tsx"),
    source("components/home/projects-showcase.tsx"),
    source("components/home/marketplace-universe.tsx"),
    source("components/common/theme-toggle.tsx"),
    source("components/providers.tsx"),
  ]);

  assert.match(header, /<MobileDeliveryHeader onSearch=\{openSearch\} \/>/);
  assert.match(header, /const openSearch = \(\) => setSearchOpen\(true\);/);
  assert.doesNotMatch(
    header,
    /window\.requestAnimationFrame\(/,
    "search opening must not add frame-delayed INP presentation latency",
  );
  assert.match(header, /hidden md:block/);
  assert.match(header, /hidden h-\[76px\].*md:flex/);
  assert.match(header, /<CountrySwitcher compact \/>/);
  assert.match(header, /<LanguageToggle compact \/>/);
  assert.match(header, /<GtBalanceChip \/>/);
  assert.match(header, /data-global-smart-search-trigger/);
  assert.match(header, /data-global-account-trigger/);

  assert.match(deliveryHeader, /data-reference-mobile-header/);
  assert.match(deliveryHeader, /data-global-commerce-header/);
  assert.match(deliveryHeader, /data-global-smart-search-trigger/);
  assert.match(deliveryHeader, /<CountrySwitcher compact \/>/);
  assert.match(deliveryHeader, /<LanguageToggle compact \/>/);
  assert.match(deliveryHeader, /<GtBalanceChip compact \/>/);
  assert.match(deliveryHeader, /<ThemeToggle compact \/>/);
  assert.match(deliveryHeader, /navigator\.geolocation\.getCurrentPosition/);
  assert.match(deliveryHeader, /enableHighAccuracy: true/);
  assert.match(deliveryHeader, /createPortal\(picker, document\.body\)/);
  assert.match(deliveryHeader, /data-delivery-location-trigger/);
  assert.match(deliveryHeader, /data-use-current-location/);
  assert.match(deliveryHeader, /data-selected-delivery-location/);
  assert.match(deliveryHeader, /data-confirm-delivery-location/);
  assert.match(deliveryHeader, /gt-delivery-location/);
  assert.doesNotMatch(deliveryHeader, /backgroundImage:/);

  assert.match(countrySwitcher, /data-market-count=\{COUNTRIES\.length\}/);
  assert.match(countrySwitcher, /COUNTRIES\.map\(\(candidate\) =>/);
  assert.match(countrySwitcher, /createPortal\(/);
  assert.match(countrySwitcher, /data-garhy-market-mobile-shell/);
  assert.match(countrySwitcher, /fixed inset-0 z-\[250\]/);
  assert.match(countrySwitcher, /data-market-layout=\{mobile \? "mobile-grid" : "desktop-list"\}/);
  assert.doesNotMatch(countrySwitcher, /MARKET_GROUPS/);

  assert.match(bottomNav, /data-reference-bottom-nav/);
  assert.match(bottomNav, /grid-cols-5/);
  assert.match(bottomNav, /bg-background/);
  assert.doesNotMatch(bottomNav, /bg-white\b/, "bottom nav must follow the active theme");
  assert.doesNotMatch(bottomNav, /key: "offers"/, "Offers duplicated the Categories destination");
  assert.doesNotMatch(bottomNav, /text-\[8px\]/, "labels must stay legible");
  assert.match(bottomNav, /data-hana-nav-trigger/);
  assert.match(bottomNav, /data-hana-nav-portrait/);
  assert.match(bottomNav, /<HanaAvatar3D size=\{50\} staticMode \/>/);
  assert.match(bottomNav, /المساعدة الذكية \$\{HANA_MARKET\.name\}/);
  assert.doesNotMatch(bottomNav, /whatsapp|wa\.me|PRIMARY_/i, "no phone or WhatsApp channels");
  assert.match(bottomNav, /to="\/hana"/);
  assert.doesNotMatch(bottomNav, /href="\/hana"/, "HANA must use client-side navigation");
  assert.doesNotMatch(bottomNav, /data-gt-bot-float/);
  assert.match(bottomNav, /ShoppingCart/);
  assert.match(bottomNav, /badge: cart\.count/);

  assert.match(mobileHome, /data-reference-mobile-home/);
  assert.match(mobileHome, /HERO_SLIDES/);
  assert.match(mobileHome, /campaignTiles/);
  assert.match(mobileHome, /QUICK_CATEGORIES/);
  assert.doesNotMatch(mobileHome, /framer-motion/);
  assert.match(mobileHome, /data-home-static-banner/);
  assert.doesNotMatch(mobileHome, /setInterval|data-auto-advance-ms|onTouchStart|onTouchEnd/);
  assert.match(mobileHome, /StoreCampaignBanners/);
  assert.match(mobileHome, /data-home-banner-media-slot/);
  assert.doesNotMatch(mobileHome, /viewBox="0 0 120 120"|<path d="M24 20H44/);
  assert.match(mobileHome, /data-reference-mobile-empty-catalog/);
  assert.match(mobileHome, /We do not show demo inventory/);
  assert.match(mobileHome, /data\.newArrivals/);
  assert.match(mobileHome, /data\.recommended/);
  assert.match(mobileHome, /data\.bestSellers/);
  assert.doesNotMatch(mobileHome, /prefers-reduced-motion|setInterval/);
  assert.doesNotMatch(mobileHome, /Previous banner|Next banner|العرض السابق|العرض التالي/);
  assert.doesNotMatch(mobileHome, /Add your campaign artwork|ضع صورة الحملة/);
  assert.doesNotMatch(mobileHome, /OFFER_TILES/);
  assert.doesNotMatch(mobileHome, /discoveryTiles/);
  assert.match(mobileHome, /MobileReferenceRail/);

  assert.match(mobileCategories, /data-reference-mobile-categories/);
  assert.match(results, /data-reference-mobile-results/);
  assert.match(results, /grid-cols-3/);
  assert.match(results, /fixed inset-x-3 bottom-\[78px\]/);
  assert.match(results, /Sort results|ترتيب النتائج/);
  assert.match(results, /Filters|فلترة/);

  assert.match(mobileProductCard, /data-reference-product-card/);
  assert.match(mobileProductCard, /#17191E|#111317/);
  assert.doesNotMatch(mobileProductCard, /#1769e0|bg-blue-50|#0b6c9e|#edf3ff|#eef9ff/);
  assert.match(mobileProductCard, /data-added/);
  assert.match(mobileProductCard, /toProduct\(product, lang\)/);
  assert.match(mobileProductCard, /cart\.add\(mapped, 1\)/);
  assert.match(mobileProductCard, /mapped\.compareAt && mapped\.compareAt > mapped\.price/);
  assert.match(mobileProductCard, /mapped\.fastDelivery/);
  assert.match(mobileProductCard, /mapped\.freeShipping/);
  assert.doesNotMatch(mobileProductCard, /EXPRESS|إكسبرس/);

  assert.match(desktopProductCard, /data-product-gallery-dots/);
  assert.doesNotMatch(
    desktopProductCard,
    /Previous image|Next image|الصورة السابقة|الصورة التالية/,
  );

  assert.doesNotMatch(rail, /framer-motion/);
  assert.match(rail, /overflow-x-auto/);
  assert.match(rail, /snap-mandatory/);
  assert.match(rail, /touch-pan-x/);
  assert.doesNotMatch(rail, /whileInView/);
  assert.doesNotMatch(rail, /repeat: Infinity/);

  assert.match(cart, /<MobileReferenceEmptyCart products=\{referenceProducts\} \/>/);
  assert.match(cart, /getHomePageData/);
  assert.match(auth, /data-reference-account-guest/);
  assert.match(auth, /<CountrySwitcher compact \/>/);
  assert.match(auth, /<AuthTabs \/>/);

  const marketCodes = [...markets.matchAll(/code:\s*"([A-Z]{2})"/g)].map((match) => match[1]);
  assert.deepEqual(marketCodes, CANONICAL_MARKET_CODES);
  const phoneMarketCodes = [...phoneCodes.matchAll(/iso2:\s*"([A-Z]{2})"/g)].map(
    (match) => match[1],
  );
  assert.deepEqual(phoneMarketCodes, CANONICAL_MARKET_CODES);
  assert.equal(marketCodes.filter((code) => code === "GB").length, 1);
  assert.match(markets, /United Kingdom \(England\)/);
  assert.match(markets, /South Korea/);

  assert.match(themeToggle, /type AppearanceMode = "day" \| "sunset" \| "night"/);
  assert.match(themeToggle, /data-appearance-toggle/);
  assert.match(themeToggle, /data-appearance-mode/);
  assert.match(themeToggle, /Sunset/);
  assert.match(providers, /APPEARANCE_TOKENS/);
  assert.match(providers, /themes=\{\["day", "sunset", "night"\]\}/);
  assert.match(providers, /root\.dataset\.gtAppearance = mode/);
  assert.match(providers, /root\.classList\.toggle\("dark", mode === "night"\)/);

  assert.doesNotMatch(desktopHero, /BrandMark|h-\\[200px\\]/);

  const arrowlessCardSources = [
    mobileHome,
    mobileCategories,
    mobileProductCard,
    desktopProductCard,
    desktopHero,
    desktopCategories,
    merchandisingRails,
    projectsShowcase,
    marketplaceUniverse,
  ];
  for (const cardSource of arrowlessCardSources) {
    assert.doesNotMatch(cardSource, CARD_ARROW_ICON);
  }

  const combined = [
    header,
    deliveryHeader,
    countrySwitcher,
    bottomNav,
    mobileHome,
    mobileCategories,
    results,
    mobileProductCard,
    rail,
    cart,
    auth,
    markets,
    phoneCodes,
    desktopProductCard,
    desktopHero,
    desktopCategories,
    merchandisingRails,
    projectsShowcase,
    marketplaceUniverse,
    themeToggle,
    providers,
  ].join("\n");
  assert.doesNotMatch(combined, /\bnoon\b/i);
});

test("Hana owns intentional responsive navigation entry points without a floating duplicate", async () => {
  const [
    gtBot,
    hanaEvents,
    rootRoute,
    footer,
    globalDirectory,
    logo,
    brandCss,
    bottomNav,
    header,
    contactDirectory,
  ] = await Promise.all([
    source("components/common/gt-bot-float.tsx"),
    source("lib/hana-panel.ts"),
    source("routes/__root.tsx"),
    source("components/layout/site-footer.tsx"),
    source("components/layout/contact-directory-footer.tsx"),
    source("components/common/logo.tsx"),
    readFile(path.resolve("public/assets/gt-brand.css"), "utf8"),
    source("components/layout/mobile-bottom-nav.tsx"),
    source("components/layout/site-header.tsx"),
    source("lib/contact-directory.ts"),
  ]);

  assert.match(gtBot, /data-gt-bot-panel/);
  assert.match(hanaEvents, /export const HANA_OPEN_EVENT = "gt:hana-open"/);
  assert.match(hanaEvents, /window\.dispatchEvent\(new Event\(HANA_OPEN_EVENT\)\)/);
  assert.match(gtBot, /window\.addEventListener\(HANA_OPEN_EVENT/);
  assert.doesNotMatch(gtBot, /data-gt-bot-float|data-gt-bot-dragging/);
  assert.doesNotMatch(gtBot, /setPointerCapture|localStorage|HOLD_TO_DRAG|POSITION_STORAGE/);
  assert.doesNotMatch(gtBot, /PRIMARY_WHATSAPP|wa\.me/);
  assert.match(gtBot, /data-gt-bot-contact/);
  assert.match(gtBot, /to="\/contact"/);
  assert.match(gtBot, /<HanaAvatar3D size=\{52\} state="idle" staticMode \/>/);
  assert.match(gtBot, /import\("@\/integrations\/supabase\/client"\)/);
  assert.match(gtBot, /isSupabaseConfigured/);
  assert.match(gtBot, /Guests consume no AI credits|الزائر/);

  assert.match(bottomNav, /grid-cols-5/);
  assert.match(bottomNav, /key: "hana"/);
  assert.doesNotMatch(bottomNav, /key: "whatsapp"/);
  assert.match(bottomNav, /to="\/hana"/);
  assert.match(header, /data-hana-desktop-trigger/);
  assert.match(header, /href="\/hana"/);
  assert.match(header, /<HanaFace size=\{24\} \/>/);

  assert.match(brandCss, /Hana AI — integrated mobile navigation focal action/);
  assert.match(brandCss, /\[data-hana-nav-portrait\]/);
  assert.doesNotMatch(brandCss, /data-gt-bot-float/);

  assert.match(rootRoute, /<DeferredGlobalUI \/>/);
  assert.doesNotMatch(rootRoute, /<GTBotPanel \/>|<ContactDirectoryFooter \/>/);
  assert.doesNotMatch(rootRoute, /WhatsAppFloat/);
  assert.equal(
    existsSync(path.join(srcRoot, "components/common/whatsapp-float.tsx")),
    false,
    "standalone WhatsApp launcher must be removed",
  );

  assert.doesNotMatch(footer, /data-contact-directory/);
  assert.match(globalDirectory, /data-contact-directory/);
  assert.match(globalDirectory, /data-global-contact-directory/);
  assert.match(globalDirectory, /<ContactButtons tone="dark"/);
  assert.match(contactDirectory, /CONTACT_DEPARTMENTS/);
  assert.doesNotMatch(contactDirectory, /PRIMARY_PHONE|PRIMARY_WHATSAPP|96876642688/);
  for (const address of ["founder@garhy.tech", "founder@garhy.ai", "security@garhy.tech"]) {
    assert.match(contactDirectory, new RegExp(address.replace(".", "\\.")));
  }

  assert.match(logo, /BrandMark/);
  assert.match(logo, /BrandWordmark/);
  assert.match(rootRoute, /\/brand\/hawiya-symbol\.svg/);
});

test("existing marketplace security and deterministic motion contracts remain intact", async () => {
  const [announcement, securityHeaders, cartDrawer, checkout, productPage, searchOverlay] =
    await Promise.all([
      source("components/common/announcement-marquee.tsx"),
      source("lib/security-headers.ts"),
      source("components/commerce/cart-drawer.tsx"),
      source("routes/checkout.tsx"),
      source("routes/product.$slug.tsx"),
      source("components/common/search-overlay.tsx"),
    ]);

  assert.match(announcement, /window\.requestAnimationFrame\(animate\)/);
  assert.match(announcement, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(announcement, /Math\.random/);

  assert.match(securityHeaders, /process\.env\.VERCEL_ENV === "preview"/);
  assert.match(securityHeaders, /X-Robots-Tag", "noindex, nofollow, noarchive"/);
  assert.match(securityHeaders, /Cache-Control", "no-store"/);
  assert.match(securityHeaders, /frame-ancestors 'none'/);
  assert.match(securityHeaders, /X-Frame-Options", "DENY"/);

  assert.doesNotMatch(cartDrawer, /FREE_SHIPPING_THRESHOLD/);
  assert.match(checkout, /const currencyCode = cart\?\.currencyCode/);
  assert.match(productPage, /getMarketUi\(locale\)/);
  assert.match(searchOverlay, /recognition\.lang = locale/);
});


test("storefront motion is static and localized campaign banners are present", async () => {
  const [announcements, banners, brandCss, mainBanner, hanaBanner, catalogueBanner] = await Promise.all([
    source("components/layout/store-announcement-bars.tsx"),
    source("components/home/store-campaign-banners.tsx"),
    readFile(path.resolve("public/assets/gt-brand.css"), "utf8"),
    readFile(path.resolve("public/assets/banners/hawya-main.svg"), "utf8"),
    readFile(path.resolve("public/assets/banners/hana-assistant.svg"), "utf8"),
    readFile(path.resolve("public/assets/banners/catalog-discovery.svg"), "utf8"),
  ]);

  assert.doesNotMatch(announcements, /@keyframes|animation(Name|Duration|IterationCount)|marquee/);
  assert.match(announcements, /announcements\.map/);
  assert.match(banners, /HΛW¥Λ STORΞ/);
  assert.match(banners, /StoreCampaignBanners/);
  assert.match(banners, /loading="lazy"/);
  assert.doesNotMatch(brandCss, /gt-hana-nav-glow/);
  assert.match(mainBanner, /HΛW¥Λ/);
  assert.match(hanaBanner, /HΛNΛ/);
  assert.match(catalogueBanner, /DISCOVER MORE/);
});

test("critical geometry is eager while decorative discovery CSS remains deferred", async () => {
  const [root, discovery, criticalCss, brandCss] = await Promise.all([
    source("routes/__root.tsx"),
    source("components/home/gt-premium-discovery.tsx"),
    source("critical-layout.css"),
    readFile(path.resolve("public/assets/gt-brand.css"), "utf8"),
  ]);

  assert.match(root, /import criticalLayoutCss from "\.\.\/critical-layout\.css\?url";/);
  assert.match(root, /\{ rel: "stylesheet", href: criticalLayoutCss \}/);
  assert.match(discovery, /import "@\/gt-surface-system\.css";/);
  assert.match(criticalCss, /\[data-home-hero-card\][\s\S]*height: 174px/);
  assert.match(criticalCss, /\[data-reference-product-card\][\s\S]*height: 286px/);
  assert.match(criticalCss, /\.category-page-hero[\s\S]*min-height: 230px/);
  assert.doesNotMatch(brandCss, /animation: gt-hana-nav-glow/);
});

 
test("primary mobile controls expose accessible 44px touch targets", async () => {
  const [language, country, theme, balance, mobileHome] = await Promise.all([
    source("components/common/language-toggle.tsx"),
    source("components/commerce/country-switcher.tsx"),
    source("components/common/theme-toggle.tsx"),
    source("components/commerce/gt-balance-chip.tsx"),
    source("components/home/mobile-reference-home.tsx"),
  ]);

  assert.match(language, /inline-flex h-11 shrink-0/);
  assert.match(country, /compact \? "h-11 min-w-0 gap-1\.5 px-2"/);
  assert.match(theme, /inline-flex h-11 items-center/);
  assert.match(theme, /compact \? "w-11 px-0"/);
  assert.match(balance, /relative h-11 w-11 justify-center p-0/);
  assert.match(mobileHome, /inline-flex min-h-11 min-w-11 items-center justify-center/);
});


test("shared storefront chrome uses the approved black-and-orange accent palette", async () => {
  const [bottomNav, language, theme, country, catalog] = await Promise.all([
    source("components/layout/mobile-bottom-nav.tsx"),
    source("components/common/language-toggle.tsx"),
    source("components/common/theme-toggle.tsx"),
    source("components/commerce/country-switcher.tsx"),
    source("routes/catalog.index.tsx"),
  ]);
  const sharedChrome = [bottomNav, language, theme, country, catalog].join("\n");
  assert.doesNotMatch(
    sharedChrome,
    /#1769e0|#1d3f8f|#79b8ff|#9fd0ff|#07152f|#0d326b|#0f3f82|#dce8fb|rgba\(23,105,224|rgba\(15,43,91|bg-blue-|border-blue-|ring-blue-|from-blue-|to-blue-/i,
    "shared controls must use the approved orange accent rather than legacy blue",
  );
  assert.match(sharedChrome, /#f26a21/);
});
