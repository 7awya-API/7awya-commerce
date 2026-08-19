import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { ar } from "./locales/ar";
import { en } from "./locales/en";
import { marketLocaleOverrides } from "./locales/market-overrides";
import type { MarketLocale } from "./commerce/markets";

export const MARKET_LOCALES: MarketLocale[] = [
  "ar-SA",
  "ar-AE",
  "ar-OM",
  "ar-KW",
  "ar-QA",
  "ar-BH",
  "ar-MA",
  "ar-DZ",
  "ar-TN",
  "ar-JO",
  "de-DE",
  "fr-FR",
  "it-IT",
  "en-GB",
  "zh-CN",
  "ja-JP",
  "ms-MY",
];

export const SUPPORTED_STOREFRONT_LOCALES = ["ar", "en", ...MARKET_LOCALES] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function deepMerge(
  base: Record<string, unknown>,
  override: Record<string, unknown>,
): Record<string, unknown> {
  const result: Record<string, unknown> = { ...base };
  for (const [key, value] of Object.entries(override)) {
    const baseValue = result[key];
    result[key] = isRecord(baseValue) && isRecord(value) ? deepMerge(baseValue, value) : value;
  }
  return result;
}

function buildMarketResource(locale: MarketLocale): Record<string, unknown> {
  const base = locale.startsWith("ar-") ? ar : en;
  return deepMerge(base, marketLocaleOverrides[locale] ?? {});
}

const marketResources = Object.fromEntries(
  MARKET_LOCALES.map((locale) => [locale, { translation: buildMarketResource(locale) }]),
);

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      ar: { translation: ar },
      en: { translation: en },
      ...marketResources,
    },
    // SSR and the first client render must be identical. Start in English and
    // apply the stored/browser/market locale only after hydration.
    fallbackLng: "en",
    lng: "en",
    supportedLngs: [...SUPPORTED_STOREFRONT_LOCALES],
    interpolation: { escapeValue: false },
    initAsync: false,
  });
}

export default i18n;

export function resolveSupportedLocale(value?: string | null): string {
  const normalized = value?.trim();
  if (!normalized) return "en";

  const exact = SUPPORTED_STOREFRONT_LOCALES.find(
    (locale) => locale.toLowerCase() === normalized.toLowerCase(),
  );
  if (exact) return exact;

  const lower = normalized.toLowerCase();
  if (lower.startsWith("ar")) return "ar";
  if (lower.startsWith("de")) return "de-DE";
  if (lower.startsWith("fr")) return "fr-FR";
  if (lower.startsWith("it")) return "it-IT";
  if (lower.startsWith("zh")) return "zh-CN";
  if (lower.startsWith("ja")) return "ja-JP";
  if (lower.startsWith("ms")) return "ms-MY";
  if (lower.startsWith("en")) return "en";
  return "en";
}

export const RTL_LANGS = ["ar"];
export const isRTL = (lng: string) => lng.toLowerCase().startsWith("ar");
