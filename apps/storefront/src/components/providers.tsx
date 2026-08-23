import { ThemeProvider, useTheme } from "next-themes";
import { useEffect, type ReactNode } from "react";

import { CartDrawer } from "@/components/commerce/cart-drawer";
import { FlyToCart } from "@/components/commerce/fly-to-cart";
import { Toaster } from "@/components/ui/sonner";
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

const APPEARANCE_TOKENS: Record<"day" | "sunset" | "night", Record<string, string>> = {
  day: {
    "--background": "oklch(0.974 0.005 250)",
    "--foreground": "oklch(0.23 0.03 264)",
    "--card": "oklch(1 0 0)",
    "--card-foreground": "oklch(0.23 0.03 264)",
    "--popover": "oklch(1 0 0)",
    "--popover-foreground": "oklch(0.23 0.03 264)",
    "--primary": "oklch(0.52 0.17 257)",
    "--primary-foreground": "oklch(0.99 0 0)",
    "--secondary": "oklch(0.965 0.012 264)",
    "--secondary-foreground": "oklch(0.25 0.03 264)",
    "--muted": "oklch(0.97 0.01 264)",
    "--muted-foreground": "oklch(0.5 0.025 264)",
    "--accent": "oklch(0.95 0.03 264)",
    "--accent-foreground": "oklch(0.27 0.05 264)",
    "--border": "oklch(0.92 0.012 264)",
    "--input": "oklch(0.92 0.012 264)",
    "--ring": "oklch(0.52 0.17 257)",
    "--brand": "oklch(0.52 0.17 257)",
    "--brand-foreground": "oklch(0.99 0 0)",
    "--brand-soft": "oklch(0.965 0.03 264)",
    "--luxury-purple": "oklch(0.5 0.21 298)",
    "--luxury-purple-soft": "oklch(0.965 0.035 298)",
    "--cyan-accent": "oklch(0.53 0.12 233)",
    "--hairline": "oklch(0.92 0.012 264)",
    "--surface": "oklch(0.985 0.01 264)",
    "--surface-elevated": "oklch(1 0 0)",
    "--sidebar": "oklch(0.985 0.01 264)",
    "--sidebar-foreground": "oklch(0.23 0.03 264)",
    "--sidebar-border": "oklch(0.92 0.012 264)",
  },
  sunset: {
    "--background": "oklch(0.955 0.02 65)",
    "--foreground": "oklch(0.25 0.045 30)",
    "--card": "oklch(0.985 0.012 70)",
    "--card-foreground": "oklch(0.25 0.045 30)",
    "--popover": "oklch(0.985 0.012 70)",
    "--popover-foreground": "oklch(0.25 0.045 30)",
    "--primary": "oklch(0.55 0.17 32)",
    "--primary-foreground": "oklch(0.99 0.006 70)",
    "--secondary": "oklch(0.92 0.035 55)",
    "--secondary-foreground": "oklch(0.29 0.05 32)",
    "--muted": "oklch(0.935 0.025 65)",
    "--muted-foreground": "oklch(0.47 0.035 35)",
    "--accent": "oklch(0.9 0.06 44)",
    "--accent-foreground": "oklch(0.3 0.06 30)",
    "--border": "oklch(0.86 0.035 55)",
    "--input": "oklch(0.86 0.035 55)",
    "--ring": "oklch(0.56 0.17 32)",
    "--brand": "oklch(0.53 0.17 32)",
    "--brand-foreground": "oklch(0.99 0.006 70)",
    "--brand-soft": "oklch(0.92 0.06 48)",
    "--luxury-purple": "oklch(0.49 0.16 320)",
    "--luxury-purple-soft": "oklch(0.91 0.055 325)",
    "--cyan-accent": "oklch(0.55 0.08 220)",
    "--hairline": "oklch(0.86 0.035 55)",
    "--surface": "oklch(0.965 0.02 65)",
    "--surface-elevated": "oklch(0.99 0.008 70)",
    "--sidebar": "oklch(0.96 0.022 65)",
    "--sidebar-foreground": "oklch(0.25 0.045 30)",
    "--sidebar-border": "oklch(0.86 0.035 55)",
  },
  night: {
    "--background": "oklch(0.18 0.025 265)",
    "--foreground": "oklch(0.96 0.008 265)",
    "--card": "oklch(0.215 0.028 265)",
    "--card-foreground": "oklch(0.96 0.008 265)",
    "--popover": "oklch(0.215 0.028 265)",
    "--popover-foreground": "oklch(0.96 0.008 265)",
    "--primary": "oklch(0.7 0.15 255)",
    "--primary-foreground": "oklch(0.17 0.03 265)",
    "--secondary": "oklch(0.26 0.03 265)",
    "--secondary-foreground": "oklch(0.96 0.008 265)",
    "--muted": "oklch(0.26 0.03 265)",
    "--muted-foreground": "oklch(0.72 0.02 265)",
    "--accent": "oklch(0.3 0.06 280)",
    "--accent-foreground": "oklch(0.96 0.008 265)",
    "--border": "oklch(1 0 0 / 10%)",
    "--input": "oklch(1 0 0 / 12%)",
    "--ring": "oklch(0.7 0.15 255)",
    "--brand": "oklch(0.7 0.15 255)",
    "--brand-foreground": "oklch(0.16 0.03 265)",
    "--brand-soft": "oklch(0.3 0.07 270)",
    "--luxury-purple": "oklch(0.68 0.17 298)",
    "--luxury-purple-soft": "oklch(0.32 0.08 298)",
    "--cyan-accent": "oklch(0.74 0.14 232)",
    "--hairline": "oklch(1 0 0 / 8%)",
    "--surface": "oklch(0.2 0.028 265)",
    "--surface-elevated": "oklch(0.235 0.03 265)",
    "--sidebar": "oklch(0.2 0.028 265)",
    "--sidebar-foreground": "oklch(0.96 0.008 265)",
    "--sidebar-border": "oklch(1 0 0 / 8%)",
  },
};

function AppearanceSync() {
  const { theme } = useTheme();

  useEffect(() => {
    const mode = theme === "sunset" || theme === "night" ? theme : "day";
    const root = document.documentElement;
    root.dataset.gtAppearance = mode;
    root.classList.toggle("dark", mode === "night");
    for (const [property, value] of Object.entries(APPEARANCE_TOKENS[mode])) {
      root.style.setProperty(property, value);
    }
  }, [theme]);

  return null;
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
      <AppearanceSync />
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
