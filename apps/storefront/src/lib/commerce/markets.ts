export type MarketGroupId = "gulf" | "mena" | "global";

// The union intentionally preserves every locale already supported by i18n and
// market-experience, even when a locale is not currently a selectable market.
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

const shipping = {
  shipping: "Calculated at checkout",
  shippingAr: "يُحسب عند الدفع",
} as const;

// Canonical commerce markets. England is represented by the sovereign UK/GB
// market so checkout, E.164 phone identity and ISO/currency data are not duplicated.
export const COUNTRIES: Country[] = [
  { code: "SA", name: "Saudi Arabia", nameAr: "المملكة العربية السعودية", flag: "🇸🇦", currency: "SAR", symbol: "ر.س", locale: "ar-SA", uiLocale: "ar-SA", languageNativeName: "العربية السعودية", lang: "ar", group: "gulf", ...shipping },
  { code: "AE", name: "United Arab Emirates", nameAr: "الإمارات العربية المتحدة", flag: "🇦🇪", currency: "AED", symbol: "د.إ", locale: "ar-AE", uiLocale: "ar-AE", languageNativeName: "العربية الإماراتية", lang: "ar", group: "gulf", ...shipping },
  { code: "EG", name: "Egypt", nameAr: "مصر", flag: "🇪🇬", currency: "EGP", symbol: "ج.م", locale: "ar-EG", uiLocale: "ar-EG", languageNativeName: "العربية المصرية", lang: "ar", group: "mena", ...shipping },
  { code: "KW", name: "Kuwait", nameAr: "الكويت", flag: "🇰🇼", currency: "KWD", symbol: "د.ك", locale: "ar-KW", uiLocale: "ar-KW", languageNativeName: "العربية الكويتية", lang: "ar", group: "gulf", ...shipping },
  { code: "QA", name: "Qatar", nameAr: "قطر", flag: "🇶🇦", currency: "QAR", symbol: "ر.ق", locale: "ar-QA", uiLocale: "ar-QA", languageNativeName: "العربية القطرية", lang: "ar", group: "gulf", ...shipping },
  { code: "OM", name: "Oman", nameAr: "سلطنة عُمان", flag: "🇴🇲", currency: "OMR", symbol: "ر.ع", locale: "ar-OM", uiLocale: "ar-OM", languageNativeName: "العربية العُمانية", lang: "ar", group: "gulf", ...shipping },
  { code: "BH", name: "Bahrain", nameAr: "مملكة البحرين", flag: "🇧🇭", currency: "BHD", symbol: "د.ب", locale: "ar-BH", uiLocale: "ar-BH", languageNativeName: "العربية البحرينية", lang: "ar", group: "gulf", ...shipping },
  { code: "MA", name: "Morocco", nameAr: "المغرب", flag: "🇲🇦", currency: "MAD", symbol: "د.م.", locale: "ar-MA", uiLocale: "ar-MA", languageNativeName: "العربية المغربية", lang: "ar", group: "mena", ...shipping },
  { code: "DZ", name: "Algeria", nameAr: "الجزائر", flag: "🇩🇿", currency: "DZD", symbol: "د.ج", locale: "ar-DZ", uiLocale: "ar-DZ", languageNativeName: "العربية الجزائرية", lang: "ar", group: "mena", ...shipping },
  { code: "TN", name: "Tunisia", nameAr: "تونس", flag: "🇹🇳", currency: "TND", symbol: "د.ت", locale: "ar-TN", uiLocale: "ar-TN", languageNativeName: "العربية التونسية", lang: "ar", group: "mena", ...shipping },
  { code: "TR", name: "Turkey", nameAr: "تركيا", flag: "🇹🇷", currency: "TRY", symbol: "₺", locale: "tr-TR", uiLocale: "en-GB", languageNativeName: "Türkçe", lang: "en", group: "global", ...shipping },
  { code: "IT", name: "Italy", nameAr: "إيطاليا", flag: "🇮🇹", currency: "EUR", symbol: "€", locale: "it-IT", uiLocale: "en-GB", languageNativeName: "Italiano", lang: "en", group: "global", ...shipping },
  { code: "FR", name: "France", nameAr: "فرنسا", flag: "🇫🇷", currency: "EUR", symbol: "€", locale: "fr-FR", uiLocale: "en-GB", languageNativeName: "Français", lang: "en", group: "global", ...shipping },
  { code: "GB", name: "United Kingdom (England)", nameAr: "المملكة المتحدة (إنجلترا)", flag: "🇬🇧", currency: "GBP", symbol: "£", locale: "en-GB", uiLocale: "en-GB", languageNativeName: "English", lang: "en", group: "global", ...shipping },
  { code: "SE", name: "Sweden", nameAr: "السويد", flag: "🇸🇪", currency: "SEK", symbol: "kr", locale: "sv-SE", uiLocale: "en-GB", languageNativeName: "Svenska", lang: "en", group: "global", ...shipping },
  { code: "CZ", name: "Czech Republic", nameAr: "جمهورية التشيك", flag: "🇨🇿", currency: "CZK", symbol: "Kč", locale: "cs-CZ", uiLocale: "en-GB", languageNativeName: "Čeština", lang: "en", group: "global", ...shipping },
  { code: "CH", name: "Switzerland", nameAr: "سويسرا", flag: "🇨🇭", currency: "CHF", symbol: "CHF", locale: "de-CH", uiLocale: "en-GB", languageNativeName: "Deutsch", lang: "en", group: "global", ...shipping },
  { code: "CA", name: "Canada", nameAr: "كندا", flag: "🇨🇦", currency: "CAD", symbol: "C$", locale: "en-CA", uiLocale: "en-GB", languageNativeName: "English", lang: "en", group: "global", ...shipping },
  { code: "US", name: "United States", nameAr: "الولايات المتحدة", flag: "🇺🇸", currency: "USD", symbol: "$", locale: "en-US", uiLocale: "en-GB", languageNativeName: "English", lang: "en", group: "global", ...shipping },
  { code: "CN", name: "China", nameAr: "الصين", flag: "🇨🇳", currency: "CNY", symbol: "¥", locale: "zh-CN", uiLocale: "en-GB", languageNativeName: "中文", lang: "en", group: "global", ...shipping },
  { code: "JP", name: "Japan", nameAr: "اليابان", flag: "🇯🇵", currency: "JPY", symbol: "¥", locale: "ja-JP", uiLocale: "en-GB", languageNativeName: "日本語", lang: "en", group: "global", ...shipping },
  { code: "KR", name: "South Korea", nameAr: "كوريا الجنوبية", flag: "🇰🇷", currency: "KRW", symbol: "₩", locale: "ko-KR", uiLocale: "en-GB", languageNativeName: "한국어", lang: "en", group: "global", ...shipping },
  { code: "MY", name: "Malaysia", nameAr: "ماليزيا", flag: "🇲🇾", currency: "MYR", symbol: "RM", locale: "ms-MY", uiLocale: "en-GB", languageNativeName: "Bahasa Melayu", lang: "en", group: "global", ...shipping },
  { code: "TW", name: "Taiwan", nameAr: "تايوان", flag: "🇹🇼", currency: "TWD", symbol: "NT$", locale: "zh-TW", uiLocale: "en-GB", languageNativeName: "中文", lang: "en", group: "global", ...shipping },
];

export const MARKET_GROUPS: Array<{ id: MarketGroupId; name: string; nameAr: string }> = [
  { id: "gulf", name: "Gulf", nameAr: "دول الخليج" },
  { id: "mena", name: "Middle East & North Africa", nameAr: "الشرق الأوسط وشمال أفريقيا" },
  { id: "global", name: "International", nameAr: "الأسواق الدولية" },
];

export const DISPLAY_CURRENCIES = Array.from(new Set(COUNTRIES.map((country) => country.currency)));
