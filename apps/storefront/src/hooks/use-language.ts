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

  // The dedicated UI-language key is authoritative. rw_lang is also used by
  // commerce market hydration, so it can only act as a legacy fallback when no
  // explicit visitor choice has been persisted yet.
  const explicit = window.localStorage.getItem(EXPLICIT_LANGUAGE_STORAGE_KEY);
  if (explicit === "ar" || explicit === "en") return explicit;

  const legacyDirect = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (legacyDirect === "ar" || legacyDirect === "en") return legacyDirect;

  return null;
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
  const explicitPreferenceRef = useRef<StorefrontLanguage | null>(null);

  if (typeof window !== "undefined" && explicitPreferenceRef.current === null) {
    explicitPreferenceRef.current = readExplicitLanguagePreference();
  }

  const locale = resolveSupportedLocale(i18n.resolvedLanguage || i18n.language);
  const lang = baseLanguage(locale);
  const dir = isRTL(locale) ? "rtl" : "ltr";

  // Market hydration may suggest a market locale, but an explicit AR/EN choice
  // must remain authoritative. Re-assert asynchronously so a competing provider
  // cannot win merely because its languageChanged handler ran later in the same
  // event turn.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const enforceExplicitPreference = (nextLanguage: string) => {
      const explicit = explicitPreferenceRef.current ?? readExplicitLanguagePreference();
      if (!explicit) return;

      explicitPreferenceRef.current = explicit;
      persistExplicitLanguage(explicit);

      const next = baseLanguage(resolveSupportedLocale(nextLanguage));
      if (next === explicit) {
        syncDocumentLanguage(explicit);
        return;
      }

      queueMicrotask(() => {
        const active = baseLanguage(
          resolveSupportedLocale(i18n.resolvedLanguage || i18n.language),
        );
        if (active !== explicit) void i18n.changeLanguage(explicit);
      });
    };

    i18n.on("languageChanged", enforceExplicitPreference);
    return () => i18n.off("languageChanged", enforceExplicitPreference);
  }, [i18n]);

  // Restore a persisted visitor choice after hydration. If there is no explicit
  // choice yet, retain the existing market-language fallback for compatibility.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const explicit = explicitPreferenceRef.current ?? readExplicitLanguagePreference();
    const stored = explicit ?? window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (!stored) return;

    const target = explicit ?? baseLanguage(resolveSupportedLocale(stored));
    const active = baseLanguage(resolveSupportedLocale(i18n.resolvedLanguage || i18n.language));

    if (explicit) {
      explicitPreferenceRef.current = explicit;
      persistExplicitLanguage(explicit);
      syncDocumentLanguage(explicit);
    }

    if (active !== target) void i18n.changeLanguage(target);
  }, [i18n, locale]);

  const setLang = async (value: string) => {
    const target = baseLanguage(resolveSupportedLocale(value));
    explicitPreferenceRef.current = target;

    if (typeof window !== "undefined") {
      persistExplicitLanguage(target);
      syncDocumentLanguage(target);
    }

    await i18n.changeLanguage(target);
  };

  const toggle = () => setLang(lang === "ar" ? "en" : "ar");

  return { lang, locale, dir, t, toggle, setLang };
}
