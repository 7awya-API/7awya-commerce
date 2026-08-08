import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { ar } from "./locales/ar";
import { en } from "./locales/en";

if (!i18n.isInitialized) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        ar: { translation: ar },
        en: { translation: en },
      },
      // SSR and the first client render intentionally start in English so
      // hydration is deterministic. LangSync applies the stored/browser
      // preference after mount. Detector caching is disabled here so the
      // forced hydration language can never overwrite rw_lang before LangSync
      // reads it.
      fallbackLng: "en",
      lng: "en",
      supportedLngs: ["ar", "en"],
      interpolation: { escapeValue: false },
      initAsync: false,
      detection: {
        order: ["localStorage", "navigator"],
        lookupLocalStorage: "rw_lang",
        caches: [],
      },
    });
}

export default i18n;
export const RTL_LANGS = ["ar"];
export const isRTL = (lng: string) => RTL_LANGS.includes(lng);
