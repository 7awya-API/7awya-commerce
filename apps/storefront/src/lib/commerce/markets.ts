export type MarketGroupId = "gulf" | "mena";

// Keep the internal locale resource type broad so legacy translation resources can remain
// buildable. The selectable commerce markets are restricted independently by COUNTRIES below.
export type MarketLocale =
  | "ar-SA"
  | "ar-AE"
  | "ar-EG"
  | "ar-OM"
  | "ar-KW"
  | "ar-QA"
  | "ar-BH"
  | "ar-MA"
  | "ar-DZ"
  | "ar-TN"
  | "ar-JO"
  | "de-DE"
  | "fr-FR"
  | "it-IT"
  | "en-GB"
  | "zh-CN"
  | "ja-JP"
  | "ms-MY";

export type Country = {
  code: string;
  name: string;
  nameAr: string;
  flag: string;
  currency: string;
  symbol: string;
  locale: string;
  uiLocale: MarketLocale;
  languageNativeName: string;
  lang: "ar" | "en";
  group: MarketGroupId;
  shipping: string;
  shippingAr: string;
};

// Marketplace markets intentionally mirror the seven country choices in the
// approved mobile commerce reference: GCC + Egypt. Keep this ordered list
// stable because the mobile country sheet renders it verbatim.
export const COUNTRIES: Country[] = [
  {
    code: "SA",
    name: "Saudi Arabia",
    nameAr: "المملكة العربية السعودية",
    flag: "🇸🇦",
    currency: "SAR",
    symbol: "ر.س",
    locale: "ar-SA",
    uiLocale: "ar-SA",
    languageNativeName: "العربية السعودية",
    lang: "ar",
    group: "gulf",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "AE",
    name: "United Arab Emirates",
    nameAr: "الإمارات العربية المتحدة",
    flag: "🇦🇪",
    currency: "AED",
    symbol: "د.إ",
    locale: "ar-AE",
    uiLocale: "ar-AE",
    languageNativeName: "العربية الإماراتية",
    lang: "ar",
    group: "gulf",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "EG",
    name: "Egypt",
    nameAr: "مصر",
    flag: "🇪🇬",
    currency: "EGP",
    symbol: "ج.م",
    locale: "ar-EG",
    uiLocale: "ar-EG",
    languageNativeName: "العربية المصرية",
    lang: "ar",
    group: "mena",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "KW",
    name: "Kuwait",
    nameAr: "الكويت",
    flag: "🇰🇼",
    currency: "KWD",
    symbol: "د.ك",
    locale: "ar-KW",
    uiLocale: "ar-KW",
    languageNativeName: "العربية الكويتية",
    lang: "ar",
    group: "gulf",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "QA",
    name: "Qatar",
    nameAr: "قطر",
    flag: "🇶🇦",
    currency: "QAR",
    symbol: "ر.ق",
    locale: "ar-QA",
    uiLocale: "ar-QA",
    languageNativeName: "العربية القطرية",
    lang: "ar",
    group: "gulf",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "OM",
    name: "Oman",
    nameAr: "سلطنة عُمان",
    flag: "🇴🇲",
    currency: "OMR",
    symbol: "ر.ع",
    locale: "ar-OM",
    uiLocale: "ar-OM",
    languageNativeName: "العربية العُمانية",
    lang: "ar",
    group: "gulf",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "BH",
    name: "Bahrain",
    nameAr: "مملكة البحرين",
    flag: "🇧🇭",
    currency: "BHD",
    symbol: "د.ب",
    locale: "ar-BH",
    uiLocale: "ar-BH",
    languageNativeName: "العربية البحرينية",
    lang: "ar",
    group: "gulf",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
];

export const MARKET_GROUPS: Array<{
  id: MarketGroupId;
  name: string;
  nameAr: string;
}> = [
  { id: "gulf", name: "Gulf", nameAr: "دول الخليج" },
  { id: "mena", name: "Egypt", nameAr: "مصر" },
];

export const DISPLAY_CURRENCIES = Array.from(new Set(COUNTRIES.map((country) => country.currency)));
