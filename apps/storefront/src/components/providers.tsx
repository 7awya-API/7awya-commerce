import { ThemeProvider } from "next-themes";
import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import i18n, { resolveSupportedLocale } from "@/lib/i18n";
import { useLanguage } from "@/hooks/use-language";
import { Toaster } from "@/components/ui/sonner";
import { CommerceProvider } from "@/contexts/commerce-context";
import { CartDrawer } from "@/components/commerce/cart-drawer";
import { FlyToCart } from "@/components/commerce/fly-to-cart";

function LangSync({ children }: { children: ReactNode }) {
  const { locale, dir } = useLanguage();

  // SSR + the first client render stay English so hydration is deterministic.
  // Restore the user's stored/browser locale only after the full page load and
  // a short post-load settling window. Country selection can subsequently
  // promote this to the selected market's exact native locale.
  useEffect(() => {
    let timer: number | undefined;

    const restoreLocale = () => {
      timer = window.setTimeout(() => {
        const stored = window.localStorage.getItem("rw_lang");
        const browser = window.navigator.languages?.[0] ?? window.navigator.language;
        const target = resolveSupportedLocale(stored || browser);
        const current = resolveSupportedLocale(i18n.resolvedLanguage || i18n.language);

        if (target !== current) {
          void i18n.changeLanguage(target);
        }
      }, 150);
    };

    if (document.readyState === "complete") {
      restoreLocale();
    } else {
      window.addEventListener("load", restoreLocale, { once: true });
    }

    return () => {
      window.removeEventListener("load", restoreLocale);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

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
