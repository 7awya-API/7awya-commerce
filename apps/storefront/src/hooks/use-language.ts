import { useEffect } from "react";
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

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const setLang = async (value: string) => {
    await i18n.changeLanguage(normalizeLanguage(value));
  };

  const toggle = () => setLang(lang === "ar" ? "en" : "ar");

  return { lang, dir, t, toggle, setLang };
}
