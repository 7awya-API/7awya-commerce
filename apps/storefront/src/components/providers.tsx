import { ThemeProvider } from "next-themes";
import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import i18n from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { Toaster } from "@/components/ui/sonner";
import { CommerceProvider } from "@/contexts/commerce-context";
import { CartDrawer } from "@/components/commerce/cart-drawer";
import { FlyToCart } from "@/components/commerce/fly-to-cart";

function normalizeDetectedLanguage(value?: string | null): "ar" | "en" {
  return value?.toLowerCase().startsWith("ar") ? "ar" : "en";
}

function LangSync({ children }: { children: ReactNode }) {
  const { lang, dir } = useLanguage();

  // SSR + the first client render stay English to keep hydration deterministic.
  // After mount, prefer the user's explicit stored choice, then the browser
  // locale. i18n's initial forced language is never allowed to overwrite
  // rw_lang (see i18n.ts).
  useEffect(() => {
    const stored = window.localStorage.getItem("rw_lang");
    const browser = window.navigator.languages?.[0] ?? window.navigator.language;
    const target = normalizeDetectedLanguage(stored || browser);
    const current = normalizeDetectedLanguage(i18n.resolvedLanguage || i18n.language);

    if (target !== current) {
      void i18n.changeLanguage(target);
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  return <>{children}</>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <MotionConfig reducedMotion="user">
        <LangSync>
          <CommerceProvider>
            {children}
            <CartDrawer />
            <FlyToCart />
            <Toaster richColors position="top-center" />
          </CommerceProvider>
        </LangSync>
      </MotionConfig>
    </ThemeProvider>
  );
}
