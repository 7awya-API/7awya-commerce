import { ThemeProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";

import { DeferredCommerceEffects } from "@/components/commerce/deferred-commerce-effects";
import { CommerceProvider } from "@/contexts/commerce-context";
import "@/gt-surface-system.css";
import { useLanguage } from "@/hooks/use-language";

function LangSync({ children }: { children: ReactNode }) {
  const { locale, dir } = useLanguage();

  useEffect(() => {
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  return <>{children}</>;
}

function AppearanceSync() {
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    if (theme === "sunset") {
      document.documentElement.classList.remove("sunset");
      setTheme("day");
      return;
    }
    const isDark = theme === "night";
    const root = document.documentElement;
    root.dataset.gtAppearance = isDark ? "night" : "day";
    root.classList.toggle("dark", isDark);
    root.classList.toggle("night", isDark);
  }, [theme]);

  return null;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="day"
      themes={["day", "night"]}
      enableSystem={false}
      disableTransitionOnChange
    >
      <AppearanceSync />
      <LangSync>
        <CommerceProvider>
          {children}
          <DeferredCommerceEffects />
        </CommerceProvider>
      </LangSync>
    </ThemeProvider>
  );
}
