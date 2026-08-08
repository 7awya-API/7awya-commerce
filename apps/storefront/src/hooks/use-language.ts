import { useTranslation } from "react-i18next";
import { isRTL } from "@/lib/i18n";

export type StorefrontLanguage = "ar" | "en";

function normalizeLanguage(value?: string | null): StorefrontLanguage {
  return value?.toLowerCase().startsWith("ar") ? "ar" : "en";
}

export function useLanguage() {
  const { i18n, t } = useTranslation();
  const lang = normalizeLanguage(i18n.resolvedLanguage || i18n.language);
  const dir = isRTL(lang) ? "rtl" : "ltr";

  const setLang = async (value: string) => {
    const target = normalizeLanguage(value);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("rw_lang", target);
    }
    await i18n.changeLanguage(target);
  };

  const toggle = () => setLang(lang === "ar" ? "en" : "ar");

  return { lang, dir, t, toggle, setLang };
}
