import { useTranslation } from "react-i18next";
import { isRTL, resolveSupportedLocale } from "@/lib/i18n";

export type StorefrontLanguage = "ar" | "en";

function baseLanguage(value?: string | null): StorefrontLanguage {
  return value?.toLowerCase().startsWith("ar") ? "ar" : "en";
}

export function useLanguage() {
  const { i18n, t } = useTranslation();
  const locale = resolveSupportedLocale(i18n.resolvedLanguage || i18n.language);
  const lang = baseLanguage(locale);
  const dir = isRTL(locale) ? "rtl" : "ltr";

  const setLang = async (value: string) => {
    const target = resolveSupportedLocale(value);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("rw_lang", target);
    }
    await i18n.changeLanguage(target);
  };

  const toggle = () => setLang(lang === "ar" ? "en" : "ar");

  return { lang, locale, dir, t, toggle, setLang };
}
