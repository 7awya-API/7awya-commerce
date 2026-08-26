import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { isRTL, resolveSupportedLocale } from "@/lib/i18n";

export type StorefrontLanguage = "ar" | "en";

const LANGUAGE_STORAGE_KEY = "rw_lang";
const EXPLICIT_LANGUAGE_STORAGE_KEY = "gt.ui-language.v1";

function baseLanguage(value?: string | null): StorefrontLanguage {
  return value?.toLowerCase().startsWith("ar") ? "ar" : "en";
}

function readExplicitLanguagePreference(): StorefrontLanguage | null {
  if (typeof window === "undefined") return null;

  // A bare rw_lang value is an unambiguous direct UI choice. Prefer it over a
  // previously persisted explicit preference so imports, tests and older builds
  // can intentionally replace the language before the next page load.
  const direct = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (direct === "ar" || direct === "en") return direct;

  const explicit = window.localStorage.getItem(EXPLICIT_LANGUAGE_STORAGE_KEY);
  if (explicit === "ar" || explicit === "en") return explicit;

  return null;
}

export function useLanguage() {
  const { i18n, t } = useTranslation();
  const explicitPreferenceRef = useRef<StorefrontLanguage | null>(null);

  if (typeof window !== "undefined" && explicitPreferenceRef.current === null) {
    explicitPreferenceRef.current = readExplicitLanguagePreference();
  }

  const locale = resolveSupportedLocale(i18n.resolvedLanguage || i18n.language);
  const lang = baseLanguage(locale);
  const dir = isRTL(locale) ? "rtl" : "ltr";

  // Market hydration is allowed to suggest a locale, but it must never replace
  // an explicit Arabic/English choice. Re-assert that choice if another provider
  // changes i18n while the visitor preference is active.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const enforceExplicitPreference = (nextLanguage: string) => {
      const persistedExplicit = window.localStorage.getItem(EXPLICIT_LANGUAGE_STORAGE_KEY);
      const explicit =
        explicitPreferenceRef.current ??
        (persistedExplicit === "ar" || persistedExplicit === "en" ? persistedExplicit : null);
      if (!explicit) return;

      window.localStorage.setItem(EXPLICIT_LANGUAGE_STORAGE_KEY, explicit);
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, explicit);

      const next = baseLanguage(resolveSupportedLocale(nextLanguage));
      if (next !== explicit) void i18n.changeLanguage(explicit);
    };

    i18n.on("languageChanged", enforceExplicitPreference);
    return () => i18n.off("languageChanged", enforceExplicitPreference);
  }, [i18n]);

  // Market selection and UI language are independent. An explicit visitor choice
  // always wins, even if commerce hydration updates rw_lang to the market locale.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const persistedExplicit = window.localStorage.getItem(EXPLICIT_LANGUAGE_STORAGE_KEY);
    const explicit =
      explicitPreferenceRef.current ??
      (persistedExplicit === "ar" || persistedExplicit === "en" ? persistedExplicit : null);
    const stored = explicit ?? window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (!stored) return;

    const target = resolveSupportedLocale(stored);
    const active = resolveSupportedLocale(i18n.resolvedLanguage || i18n.language);

    if (explicit) {
      window.localStorage.setItem(EXPLICIT_LANGUAGE_STORAGE_KEY, explicit);
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, explicit);
    }

    if (active !== target) void i18n.changeLanguage(target);
  }, [i18n, locale]);

  const setLang = async (value: string) => {
    const target = baseLanguage(resolveSupportedLocale(value));
    explicitPreferenceRef.current = target;

    if (typeof window !== "undefined") {
      window.localStorage.setItem(EXPLICIT_LANGUAGE_STORAGE_KEY, target);
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, target);
    }

    await i18n.changeLanguage(target);
  };

  const toggle = () => setLang(lang === "ar" ? "en" : "ar");

  return { lang, locale, dir, t, toggle, setLang };
}
