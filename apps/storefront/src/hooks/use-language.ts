import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { isRTL, resolveSupportedLocale } from "@/lib/i18n";

export type StorefrontLanguage = "ar" | "en";

const LANGUAGE_STORAGE_KEY = "rw_lang";
const EXPLICIT_LANGUAGE_STORAGE_KEY = "gt.ui-language.v1";

function baseLanguage(value?: string | null): StorefrontLanguage {
  return value?.toLowerCase().startsWith("ar") ? "ar" : "en";
}

function safeReadStorage(key: string): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeWriteStorage(key: string, value: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Storage is optional in embedded browsers/private contexts. Language
    // switching must continue in memory even when persistence is unavailable.
  }
}

function safeWritePreferenceCookie(name: string, value: string) {
  if (typeof document === "undefined") return;
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";
    document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=31536000; Path=/; SameSite=Lax${secure}`;
  } catch {
    // Cookies are an enhancement; in-memory language switching remains available.
  }
}

function safeReadPreferenceCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  try {
    const prefix = `${name}=`;
    const item = document.cookie
      .split(";")
      .map((part) => part.trim())
      .find((part) => part.startsWith(prefix));
    return item ? decodeURIComponent(item.slice(prefix.length)) : null;
  } catch {
    return null;
  }
}

function readExplicitLanguagePreference(): StorefrontLanguage | null {
  const explicit =
    safeReadStorage(EXPLICIT_LANGUAGE_STORAGE_KEY) ??
    safeReadPreferenceCookie("gt_ui_language");
  return explicit === "ar" || explicit === "en" ? explicit : null;
}

function readStoredLanguageFallback(): StorefrontLanguage | null {
  const stored = safeReadStorage(LANGUAGE_STORAGE_KEY);
  if (!stored) return null;
  const normalized = stored.toLowerCase();
  if (normalized === "ar" || normalized.startsWith("ar-")) return "ar";
  if (normalized === "en" || normalized.startsWith("en-")) return "en";
  return null;
}

function persistExplicitLanguage(target: StorefrontLanguage) {
  safeWriteStorage(EXPLICIT_LANGUAGE_STORAGE_KEY, target);
  safeWriteStorage(LANGUAGE_STORAGE_KEY, target);
  safeWritePreferenceCookie("gt_ui_language", target);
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

  const changeLanguageSafely = async (target: StorefrontLanguage) => {
    try {
      await i18n.changeLanguage(target);
      syncDocumentLanguage(target);
    } catch (error) {
      // Never allow a translation/persistence failure to tear down the route.
      // The current language remains usable and the user can retry.
      console.error("[GARHY i18n] language switch failed", error);
    }
  };

  // Every hook instance reads the same dedicated explicit-preference key. This
  // avoids stale per-component copies fighting each other when i18n emits a
  // languageChanged event. Market hydration may suggest a locale through
  // rw_lang, but it cannot replace an explicit AR/EN visitor choice.
  useEffect(() => {
    if (typeof window === "undefined") return;

    const enforceExplicitPreference = (nextLanguage: string) => {
      const explicit = readExplicitLanguagePreference();
      if (!explicit) return;

      safeWriteStorage(LANGUAGE_STORAGE_KEY, explicit);

      const next = baseLanguage(resolveSupportedLocale(nextLanguage));
      if (next === explicit) {
        syncDocumentLanguage(explicit);
        return;
      }

      Promise.resolve().then(() => {
        // A second click may have changed the explicit preference before this
        // task runs. Never restore a superseded choice.
        if (readExplicitLanguagePreference() !== explicit) return;

        const active = baseLanguage(
          resolveSupportedLocale(i18n.resolvedLanguage || i18n.language),
        );
        if (active !== explicit) {
          void i18n.changeLanguage(explicit).catch((error) => {
            console.error(
              "[GARHY i18n] explicit preference restore failed",
              error,
            );
          });
        }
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
      safeWriteStorage(LANGUAGE_STORAGE_KEY, explicit);
      syncDocumentLanguage(explicit);
    }

    const active = baseLanguage(
      resolveSupportedLocale(i18n.resolvedLanguage || i18n.language),
    );
    if (active !== target) {
      void i18n.changeLanguage(target).catch((error) => {
        console.error("[GARHY i18n] stored language restore failed", error);
      });
    }
  }, [i18n, locale]);

  const setLang = async (value: string) => {
    const target = baseLanguage(resolveSupportedLocale(value));
    persistExplicitLanguage(target);
    syncDocumentLanguage(target);
    await changeLanguageSafely(target);
  };

  const toggle = () => setLang(lang === "ar" ? "en" : "ar");

  return { lang, locale, dir, t, toggle, setLang };
}
