import { ThemeProvider } from "next-themes";
import { useEffect, type ReactNode } from "react";
import { useLanguage } from "@/hooks/use-language";
import { Toaster } from "@/components/ui/sonner";
import { CommerceProvider } from "@/contexts/commerce-context";
import { CartDrawer } from "@/components/commerce/cart-drawer";
import { FlyToCart } from "@/components/commerce/fly-to-cart";

function LangSync({ children }: { children: ReactNode }) {
  const { locale, dir } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  return <>{children}</>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="day"
      themes={["day", "sunset", "night"]}
      enableSystem={false}
      disableTransitionOnChange={false}
    >
      <LangSync>
        <CommerceProvider>
          {children}
          <CartDrawer />
          <FlyToCart />
          <Toaster richColors position="top-center" />
        </CommerceProvider>
      </LangSync>
    </ThemeProvider>
  );
}
