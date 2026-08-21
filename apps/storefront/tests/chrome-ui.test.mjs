import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const srcRoot = path.resolve("src");

async function source(relativePath) {
  return readFile(path.join(srcRoot, relativePath), "utf8");
}

test("GARHY launch chrome keeps seamless, market-native UX contracts", async () => {
  const [
    announcement,
    countrySwitcher,
    gtBot,
    whatsapp,
    rootRoute,
    languageToggle,
    rotatingHint,
    siteHeader,
    marketExperience,
    markets,
    marketUniverse,
    launchCapabilities,
    commerceContext,
    i18n,
    marketUi,
    marketOverrides,
    securityHeaders,
    cartDrawer,
    checkout,
    productPage,
    searchOverlay,
    megaMenu,
  ] = await Promise.all([
    source("components/common/announcement-marquee.tsx"),
    source("components/commerce/country-switcher.tsx"),
    source("components/common/gt-bot-float.tsx"),
    source("components/common/whatsapp-float.tsx"),
    source("routes/__root.tsx"),
    source("components/common/language-toggle.tsx"),
    source("components/common/rotating-search-hint.tsx"),
    source("components/layout/site-header.tsx"),
    source("lib/commerce/market-experience.ts"),
    source("lib/commerce/markets.ts"),
    source("components/home/marketplace-universe.tsx"),
    source("components/home/launch-capabilities.tsx"),
    source("contexts/commerce-context.tsx"),
    source("lib/i18n.ts"),
    source("lib/commerce/market-ui.ts"),
    source("lib/locales/market-overrides.ts"),
    source("lib/security-headers.ts"),
    source("components/commerce/cart-drawer.tsx"),
    source("routes/checkout.tsx"),
    source("routes/product.$slug.tsx"),
    source("components/common/search-overlay.tsx"),
    source("components/layout/mega-menu.tsx"),
  ]);

  assert.match(
    announcement,
    /MarqueeGroup messages=\{copy\.marqueeMessages\} dir=\{copy\.dir\} primary/,
  );
  assert.match(
    announcement,
    /MarqueeGroup messages=\{copy\.marqueeMessages\} dir=\{copy\.dir\} hidden/,
  );
  assert.match(announcement, /data-garhy-marquee-group=\{primary \? "primary" : "clone"\}/);
  assert.match(announcement, /new ResizeObserver\(syncMarqueeGeometry\)/);
  assert.match(announcement, /primaryGroup\.getBoundingClientRect\(\)\.width/);
  assert.match(announcement, /window\.requestAnimationFrame\(animate\)/);
  assert.match(announcement, /window\.cancelAnimationFrame\(frameId\)/);
  assert.match(
    announcement,
    /offset = \(offset \+ \(elapsedMs \/ 1000\) \* MARQUEE_SPEED_PX_PER_SECOND\) % distance/,
  );
  assert.match(announcement, /translate3d\(-\$\{offset\}px, 0, 0\)/);
  assert.match(announcement, /const MARQUEE_SPEED_PX_PER_SECOND = 20/);
  assert.match(announcement, /MARQUEE_MAX_FRAME_DELTA_MS/);
  assert.match(announcement, /document\.addEventListener\("visibilitychange", resetFrameClock\)/);
  assert.match(announcement, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(announcement, /data-garhy-marquee-toggle/);
  assert.doesNotMatch(announcement, /aria-pressed=\{paused\}/);
  assert.doesNotMatch(announcement, /▶|Ⅱ/);
  assert.match(announcement, /gap-0/);
  assert.doesNotMatch(announcement, /@keyframes garhy-launch-marquee/);
  assert.doesNotMatch(announcement, /animation:\s*`?garhy-launch-marquee/);
  assert.doesNotMatch(marketExperience, /Math\.random|shuffle\s*\(/);

  assert.match(countrySwitcher, /role="dialog"/);
  assert.match(countrySwitcher, /fixed inset-0 z-\[90\] bg-black\/55/);
  assert.match(countrySwitcher, /fixed inset-x-2 bottom-2 top-2 z-\[100\]/);
  assert.match(countrySwitcher, /sm:absolute/);
  assert.match(countrySwitcher, /bg-background shadow-2xl/);
  assert.match(countrySwitcher, /Intl\.Collator/);
  assert.match(countrySwitcher, /\.sort\(\(left, right\) =>/);
  assert.match(countrySwitcher, /document\.body\.style\.overflow = "hidden"/);
  assert.doesNotMatch(countrySwitcher, /glass-popover/);

  assert.match(gtBot, /data-gt-bot-float/);
  assert.match(gtBot, /start-4/);
  assert.match(gtBot, /GT BOT متاح للأعضاء فقط/);
  assert.match(gtBot, /الزائر لا يستهلك أي رصيد AI/);
  assert.match(gtBot, /to="\/auth"/);
  assert.match(gtBot, /import\("@\/integrations\/supabase\/client"\)/);
  assert.match(gtBot, /isSupabaseConfigured/);
  assert.match(gtBot, /if \(!isSupabaseConfigured\(\)\)/);
  assert.ok(
    gtBot.indexOf("if (!isSupabaseConfigured())") < gtBot.indexOf("supabase.auth"),
    "GT BOT must never touch Supabase auth before optional configuration is verified",
  );
  assert.match(gtBot, /\.getSession\(\)[\s\S]*\.catch\(\(\) =>/);
  assert.doesNotMatch(gtBot, /wa\.me/);
  assert.match(whatsapp, /end-4/);
  assert.match(rootRoute, /<GTBotFloat \/>/);
  assert.match(rootRoute, /<WhatsAppFloat \/>/);
  assert.ok(
    rootRoute.indexOf("<GTBotFloat />") < rootRoute.indexOf("<WhatsAppFloat />"),
    "GT BOT and WhatsApp must be mounted as separate launchers",
  );

  assert.match(marketExperience, /searchPrefix: "ابحث عن"/);
  assert.match(marketExperience, /شحن محلي ودولي/);
  assert.match(marketExperience, /الدفع عند الاستلام/);
  assert.match(marketExperience, /عروض افتتاح حصرية/);
  assert.match(marketExperience, /تصنيع الملابس/);
  assert.match(marketExperience, /هل من منافس؟/);
  assert.match(marketExperience, /apparelManufacturing/);
  assert.match(marketExperience, /internationalProducts/);
  assert.match(marketExperience, /"de-DE"/);
  assert.match(marketExperience, /"fr-FR"/);
  assert.match(marketExperience, /"it-IT"/);
  assert.match(marketExperience, /"zh-CN"/);
  assert.match(marketExperience, /"ja-JP"/);
  assert.match(marketExperience, /"ms-MY"/);

  assert.match(rotatingHint, /copy\.searchPrefix/);
  assert.match(rotatingHint, /copy\.searchTerms\[index\]/);
  assert.match(rotatingHint, /setInterval/);
  assert.match(rotatingHint, /element\.animate\(/);
  assert.match(rotatingHint, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(rotatingHint, /framer-motion|AnimatePresence|motion\.span/);
  assert.ok(
    rotatingHint.indexOf("copy.searchPrefix") < rotatingHint.indexOf("ref={termRef}"),
    "the fixed search prefix must sit outside the animated term",
  );

  assert.match(marketUniverse, /MARKET_CATEGORY_KEYS\.map/);
  assert.match(marketUniverse, /manufacturingBadge/);
  assert.match(launchCapabilities, /copy\.capabilities\.shipping/);
  assert.match(launchCapabilities, /copy\.capabilities\.cod/);
  assert.match(launchCapabilities, /copy\.capabilities\.offers/);
  assert.match(launchCapabilities, /copy\.capabilities\.manufacturing/);

  assert.match(commerceContext, /country\.uiLocale/);
  assert.match(commerceContext, /i18n\.changeLanguage\(target\)/);
  assert.match(i18n, /SUPPORTED_STOREFRONT_LOCALES/);
  assert.match(i18n, /marketLocaleOverrides/);

  for (const marker of ["Deutsch", "Français", "Italiano", "简体中文", "日本語", "Bahasa Melayu"]) {
    assert.match(markets, new RegExp(marker));
  }

  const brandNames = [...marketOverrides.matchAll(/brand:\s*\{\s*name:\s*"([^"]+)"/g)].map(
    (match) => match[1],
  );
  assert.ok(brandNames.length >= 6, "expected localized brand resource entries");
  assert.ok(
    brandNames.every((name) => name === "GARHY TECH"),
    "GARHY TECH must remain untranslated in every market resource",
  );

  assert.match(securityHeaders, /process\.env\.VERCEL_ENV === "preview"/);
  assert.match(securityHeaders, /X-Robots-Tag", "noindex, nofollow, noarchive"/);
  assert.match(securityHeaders, /Cache-Control", "no-store"/);

  assert.match(cartDrawer, /getMarketUi\(locale\)/);
  assert.doesNotMatch(cartDrawer, /FREE_SHIPPING_THRESHOLD/);
  assert.match(checkout, /getMarketUi\(locale\)/);
  assert.match(checkout, /const currencyCode = cart\?\.currencyCode/);
  assert.match(productPage, /getMarketUi\(locale\)/);
  assert.match(searchOverlay, /recognition\.lang = locale/);
  assert.match(megaMenu, /getMarketExperience\(locale\)/);

  assert.match(languageToggle, /country\.languageNativeName/);
  assert.match(languageToggle, /Switch the storefront to English/);
  assert.match(siteHeader, /RotatingSearchHint/);
  assert.match(siteHeader, /LanguageToggle compact/);
  assert.match(siteHeader, /<CountrySwitcher compact \/>/);

  const combined = [
    announcement,
    countrySwitcher,
    gtBot,
    whatsapp,
    languageToggle,
    rotatingHint,
    siteHeader,
    marketExperience,
    marketUniverse,
    launchCapabilities,
    marketUi,
    marketOverrides,
    cartDrawer,
    checkout,
    productPage,
    searchOverlay,
    megaMenu,
  ].join("\n");
  assert.doesNotMatch(combined, /\bnoon\b/i);
});
