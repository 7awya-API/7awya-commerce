import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import test from "node:test";

const root = path.resolve("src");
const read = (file) => readFile(path.join(root, file), "utf8");

test("Egypt market locale is registered and AR/EN switching is fail-safe", async () => {
  const [i18nSource, languageHook, markets] = await Promise.all([
    read("lib/i18n.ts"),
    read("hooks/use-language.ts"),
    read("lib/commerce/markets.ts"),
  ]);

  assert.match(markets, /code:\s*"EG"[\s\S]*?uiLocale:\s*"ar-EG"/);
  assert.match(i18nSource, /"ar-EG"/);
  assert.match(i18nSource, /SUPPORTED_STOREFRONT_LOCALES/);

  assert.match(languageHook, /EXPLICIT_LANGUAGE_STORAGE_KEY = "gt\.ui-language\.v1"/);
  assert.match(languageHook, /function safeReadStorage/);
  assert.match(languageHook, /function safeWriteStorage[\s\S]*?try \{[\s\S]*?window\.localStorage\.setItem/);
  assert.match(languageHook, /persistExplicitLanguage[\s\S]*?safeWriteStorage/);
  assert.match(languageHook, /i18n\.on\("languageChanged"/);
  assert.match(languageHook, /\.catch\(\(error\)/);
  assert.match(languageHook, /document\.documentElement\.dir/);
});


test("initial document locale is resolved before first paint from saved preference or request market", async () => {
  const [marketDetection, rootRoute, languageHook, commerceContext] = await Promise.all([
    read("lib/api/market-detection.functions.ts"),
    read("routes/__root.tsx"),
    read("hooks/use-language.ts"),
    read("contexts/commerce-context.tsx"),
  ]);

  assert.match(marketDetection, /getInitialStorefrontPreferences/);
  assert.match(marketDetection, /gt_ui_language/);
  assert.match(marketDetection, /gt_market_country/);
  assert.match(marketDetection, /request\.cf\?\.country/);
  assert.match(marketDetection, /accept-language/);

  assert.match(rootRoute, /loader:\s*\(\)\s*=>\s*getInitialStorefrontPreferences\(\)/);
  assert.match(rootRoute, /Route\.useLoaderData\(\)/);
  assert.match(rootRoute, /lang=\{initialLocale\}\s+dir=\{initialDirection\}/);
  assert.match(rootRoute, /localStorage\.getItem\("gt\.ui-language\.v1"\)/);
  assert.match(rootRoute, /localStorage\.getItem\("rwgh\.country\.v1"\)/);

  assert.match(languageHook, /safeWritePreferenceCookie\("gt_ui_language", target\)/);
  assert.match(languageHook, /safeReadPreferenceCookie\("gt_ui_language"\)/);
  assert.match(commerceContext, /writeMarketPreferenceCookie\(code\)/);
  assert.match(commerceContext, /!hasExplicitLanguagePreference\(\)/);
});


test("SSR and hydration share one request-scoped locale and market", async () => {
  const [i18nSource, providers, rootRoute, commerceContext] = await Promise.all([
    read("lib/i18n.ts"),
    read("components/providers.tsx"),
    read("routes/__root.tsx"),
    read("contexts/commerce-context.tsx"),
  ]);

  assert.match(i18nSource, /createInstance\(\)/);
  assert.match(i18nSource, /createStorefrontI18n\(initialLocale: string\)/);
  assert.match(i18nSource, /lng: resolveSupportedLocale\(initialLocale\)/);

  assert.match(rootRoute, /getInitialStorefrontPreferences/);
  assert.match(rootRoute, /initialLocale=\{Route\.useLoaderData\(\)\.locale\}/);
  assert.match(rootRoute, /initialCountryCode=\{Route\.useLoaderData\(\)\.countryCode\}/);

  assert.match(providers, /I18nextProvider i18n=\{i18n\}/);
  assert.match(providers, /createStorefrontI18n\(initialLocale\)/);
  assert.match(providers, /CommerceProvider initialCountryCode=\{initialCountryCode\}/);

  assert.match(commerceContext, /useTranslation\(\)/);
  assert.match(commerceContext, /initialCountryCode/);
  assert.doesNotMatch(commerceContext, /import i18n from "@\/lib\/i18n"/);
});
