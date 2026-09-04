import { useEffect } from "react";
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

  const explicit = window.localStorage.getItem(EXPLICIT_LANGUAGE_STORAGE_KEY);
  return explicit === "ar" || explicit === "en" ? explicit : null;
}

function readStoredLanguageFallback(): StorefrontLanguage | null {
  if (typeof window === "undefined") return null;

  const stored = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  return stored === "ar" || stored === "en" ? stored : null;
}

function persistExplicitLanguage(target: StorefrontLanguage) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(EXPLICIT_LANGUAGE_STORAGE_KEY, target);
  window.localStorage.setItem(LANGUAGE_STORAGE_KEY, target);
}

function syncDocumentLanguage(target: StorefrontLanguage) {
  if (typeof document === "undefined") return;
  document.documentElement.lang = target;
  document.documentElement.dir = target === "ar" ? "rtl" : "ltr";
}

export function useLanguage() {
  const { i18n, t } = useTranslation();
  const locale = resolveSupportedLocale(i18n.resolvedLanguage || i18n.language);
  const lang = baseLanguage(locale);
  const dir = isRTL(locale) ? "rtl" : "ltr";

  // Every hook instance reads the same dedicated explicit-preference key. This
  // avoids stale per-component copies fighting each other when i18n emits a
  // languageChanged event. Market hydration may suggest a locale through
  // rw_lang, but it cannot replace an explicit AR/EN visitor choice.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const enforceExplicitPreference = (nextLanguage: string) => {
      const explicit = readExplicitLanguagePreference();
      if (!explicit) return;

      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, explicit);

      const next = baseLanguage(resolveSupportedLocale(nextLanguage));
      if (next === explicit) {
        syncDocumentLanguage(explicit);
        return;
      }

      queueMicrotask(() => {
        // A second click may have changed the explicit preference before this
        // microtask runs. Never restore a superseded choice.
        if (readExplicitLanguagePreference() !== explicit) return;

        const active = baseLanguage(
          resolveSupportedLocale(i18n.resolvedLanguage || i18n.language),
        );
        if (active !== explicit) void i18n.changeLanguage(explicit);
      });
    };

    i18n.on("languageChanged", enforceExplicitPreference);
    return () => i18n.off("languageChanged", enforceExplicitPreference);
  }, [i18n]);

  // Restore an explicit visitor choice after hydration. rw_lang remains a
  // legacy/market fallback only when no explicit UI-language choice exists.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const explicit = readExplicitLanguagePreference();
    const target = explicit ?? readStoredLanguageFallback();
    if (!target) return;

    if (explicit) {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, explicit);
      syncDocumentLanguage(explicit);
    }

    const active = baseLanguage(resolveSupportedLocale(i18n.resolvedLanguage || i18n.language));
    if (active !== target) void i18n.changeLanguage(target);
  }, [i18n, locale]);

  const setLang = async (value: string) => {
    const target = baseLanguage(resolveSupportedLocale(value));

    if (typeof window !== "undefined") {
      persistExplicitLanguage(target);
      syncDocumentLanguage(target);
    }

    await i18n.changeLanguage(target);
  };

  const toggle = () => setLang(lang === "ar" ? "en" : "ar");

  return { lang, locale, dir, t, toggle, setLang };
}
