import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { isRTL, resolveSupportedLocale } from "@/lib/i18n";

export type StorefrontLanguage = "ar" | "en";

const LANGUAGE_STORAGE_KEY = "rw_lang";

function baseLanguage(value?: string | null): StorefrontLanguage {
  return value?.toLowerCase().startsWith("ar") ? "ar" : "en";
}

export function useLanguage() {
  const { i18n, t } = useTranslation();
  const locale = resolveSupportedLocale(i18n.resolvedLanguage || i18n.language);
  const lang = baseLanguage(locale);
  const dir = isRTL(locale) ? "rtl" : "ltr";

  // Market selection and language selection are intentionally independent.
  // Commerce may provide an initial market locale, but once a visitor explicitly
  // chooses a language the persisted preference must win on reload and route
  // navigation. Reconcile here so market hydration cannot overwrite that choice.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (!stored) return;
    const target = resolveSupportedLocale(stored);
    const active = resolveSupportedLocale(i18n.resolvedLanguage || i18n.language);
    if (active !== target) void i18n.changeLanguage(target);
  }, [i18n, locale]);

  const setLang = async (value: string) => {
    const target = resolveSupportedLocale(value);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, target);
    }
    await i18n.changeLanguage(target);
  };

  const toggle = () => setLang(lang === "ar" ? "en" : "ar");

  return { lang, locale, dir, t, toggle, setLang };
}
