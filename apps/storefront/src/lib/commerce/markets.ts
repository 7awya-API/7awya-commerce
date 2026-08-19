export type MarketGroupId = "gulf" | "mena" | "europe" | "asia";

export type MarketLocale =
  | "ar-SA"
  | "ar-AE"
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

export const COUNTRIES: Country[] = [
  {
    code: "SA",
    name: "Saudi Arabia",
    nameAr: "السعودية",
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
    nameAr: "الإمارات",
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
    code: "OM",
    name: "Oman",
    nameAr: "عُمان",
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
    code: "BH",
    name: "Bahrain",
    nameAr: "البحرين",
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
  {
    code: "MA",
    name: "Morocco",
    nameAr: "المغرب",
    flag: "🇲🇦",
    currency: "MAD",
    symbol: "د.م.",
    locale: "ar-MA",
    uiLocale: "ar-MA",
    languageNativeName: "الدارجة المغربية",
    lang: "ar",
    group: "mena",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "DZ",
    name: "Algeria",
    nameAr: "الجزائر",
    flag: "🇩🇿",
    currency: "DZD",
    symbol: "د.ج",
    locale: "ar-DZ",
    uiLocale: "ar-DZ",
    languageNativeName: "الدارجة الجزائرية",
    lang: "ar",
    group: "mena",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "TN",
    name: "Tunisia",
    nameAr: "تونس",
    flag: "🇹🇳",
    currency: "TND",
    symbol: "د.ت",
    locale: "ar-TN",
    uiLocale: "ar-TN",
    languageNativeName: "العربي التونسي",
    lang: "ar",
    group: "mena",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "JO",
    name: "Jordan",
    nameAr: "الأردن",
    flag: "🇯🇴",
    currency: "JOD",
    symbol: "د.ا",
    locale: "ar-JO",
    uiLocale: "ar-JO",
    languageNativeName: "العربية الأردنية",
    lang: "ar",
    group: "mena",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "DE",
    name: "Germany",
    nameAr: "ألمانيا",
    flag: "🇩🇪",
    currency: "EUR",
    symbol: "€",
    locale: "de-DE",
    uiLocale: "de-DE",
    languageNativeName: "Deutsch",
    lang: "en",
    group: "europe",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "FR",
    name: "France",
    nameAr: "فرنسا",
    flag: "🇫🇷",
    currency: "EUR",
    symbol: "€",
    locale: "fr-FR",
    uiLocale: "fr-FR",
    languageNativeName: "Français",
    lang: "en",
    group: "europe",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "IT",
    name: "Italy",
    nameAr: "إيطاليا",
    flag: "🇮🇹",
    currency: "EUR",
    symbol: "€",
    locale: "it-IT",
    uiLocale: "it-IT",
    languageNativeName: "Italiano",
    lang: "en",
    group: "europe",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "GB",
    name: "England (UK)",
    nameAr: "إنجلترا (المملكة المتحدة)",
    flag: "🇬🇧",
    currency: "GBP",
    symbol: "£",
    locale: "en-GB",
    uiLocale: "en-GB",
    languageNativeName: "English",
    lang: "en",
    group: "europe",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "CN",
    name: "China",
    nameAr: "الصين",
    flag: "🇨🇳",
    currency: "CNY",
    symbol: "¥",
    locale: "zh-CN",
    uiLocale: "zh-CN",
    languageNativeName: "简体中文",
    lang: "en",
    group: "asia",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "JP",
    name: "Japan",
    nameAr: "اليابان",
    flag: "🇯🇵",
    currency: "JPY",
    symbol: "¥",
    locale: "ja-JP",
    uiLocale: "ja-JP",
    languageNativeName: "日本語",
    lang: "en",
    group: "asia",
    shipping: "Calculated at checkout",
    shippingAr: "يُحسب عند الدفع",
  },
  {
    code: "MY",
    name: "Malaysia",
    nameAr: "ماليزيا",
    flag: "🇲🇾",
    currency: "MYR",
    symbol: "RM",
    locale: "ms-MY",
    uiLocale: "ms-MY",
    languageNativeName: "Bahasa Melayu",
    lang: "en",
    group: "asia",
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
  { id: "mena", name: "Middle East & North Africa", nameAr: "الشرق الأوسط وشمال أفريقيا" },
  { id: "europe", name: "Europe", nameAr: "أوروبا" },
  { id: "asia", name: "Asia", nameAr: "آسيا" },
];

export const DISPLAY_CURRENCIES = Array.from(new Set(COUNTRIES.map((country) => country.currency)));
