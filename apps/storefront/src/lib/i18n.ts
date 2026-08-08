import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { ar } from "./locales/ar";
import { en } from "./locales/en";

if (!i18n.isInitialized) {
  i18n.use(initReactI18next).init({
    resources: {
      ar: { translation: ar },
      en: { translation: en },
    },
    // SSR and the first client render must be identical. Start both in English
    // and let LangSync apply the stored/browser preference strictly after
    // hydration. No browser detector is allowed in this initialization path.
    fallbackLng: "en",
    lng: "en",
    supportedLngs: ["ar", "en"],
    interpolation: { escapeValue: false },
    initAsync: false,
  });
}

export default i18n;
export const RTL_LANGS = ["ar"];
export const isRTL = (lng: string) => RTL_LANGS.includes(lng);
