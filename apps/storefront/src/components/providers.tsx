import { ThemeProvider } from "next-themes";
import { MotionConfig } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { useLanguage } from "@/hooks/use-language";
import { Toaster } from "@/components/ui/sonner";
import { CommerceProvider } from "@/contexts/commerce-context";
import { CartDrawer } from "@/components/commerce/cart-drawer";
import { FlyToCart } from "@/components/commerce/fly-to-cart";

function LangSync({ children }: { children: ReactNode }) {
  const { locale, dir } = useLanguage();

  // CommerceProvider is the single owner of market/locale restoration.
  // This layer only reflects the resolved i18n state onto the document so
  // components are never restarted by a second, delayed locale-restoration path.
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
