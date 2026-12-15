import { ThemeProvider, useTheme } from "next-themes";
import { useEffect, useMemo, type ReactNode } from "react";
import { I18nextProvider } from "react-i18next";

import { DeferredCommerceEffects } from "@/components/commerce/deferred-commerce-effects";
import { createStorefrontI18n } from "@/lib/i18n";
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
    "--background": "oklch(0.95 0.012 280)",
    "--foreground": "oklch(0.22 0.04 265)",
    "--card": "oklch(0.985 0.008 280)",
    "--card-foreground": "oklch(0.22 0.04 265)",
    "--popover": "oklch(0.985 0.008 280)",
    "--popover-foreground": "oklch(0.22 0.04 265)",
    "--primary": "#0b57b7",
    "--primary-foreground": "oklch(0.99 0.004 280)",
    "--secondary": "oklch(0.91 0.025 280)",
    "--secondary-foreground": "oklch(0.27 0.045 270)",
    "--muted": "oklch(0.93 0.018 280)",
    "--muted-foreground": "oklch(0.46 0.035 275)",
    "--accent": "oklch(0.9 0.04 325)",
    "--accent-foreground": "oklch(0.28 0.055 285)",
    "--border": "oklch(0.85 0.025 280)",
    "--input": "oklch(0.85 0.025 280)",
    "--ring": "#0b57b7",
    "--brand": "#0b57b7",
    "--brand-foreground": "oklch(0.99 0.004 280)",
    "--brand-soft": "oklch(0.92 0.04 278)",
    "--luxury-purple": "oklch(0.5 0.15 300)",
    "--luxury-purple-soft": "oklch(0.92 0.04 300)",
    "--cyan-accent": "oklch(0.58 0.1 225)",
    "--hairline": "oklch(0.85 0.025 280)",
    "--surface": "oklch(0.96 0.015 280)",
    "--surface-elevated": "oklch(0.99 0.006 280)",
    "--sidebar": "oklch(0.955 0.016 280)",
    "--sidebar-foreground": "oklch(0.22 0.04 265)",
    "--sidebar-border": "oklch(0.85 0.025 280)",
  },
  night: {
    "--background": "oklch(0.18 0.025 265)",
    "--foreground": "oklch(0.96 0.008 265)",
    "--card": "oklch(0.215 0.028 265)",
    "--card-foreground": "oklch(0.96 0.008 265)",
    "--popover": "oklch(0.215 0.028 265)",
    "--popover-foreground": "oklch(0.96 0.008 265)",
    "--primary": "#7ab2ff",
    "--primary-foreground": "oklch(0.17 0.03 265)",
    "--secondary": "oklch(0.26 0.03 265)",
    "--secondary-foreground": "oklch(0.96 0.008 265)",
    "--muted": "oklch(0.26 0.03 265)",
    "--muted-foreground": "oklch(0.72 0.02 265)",
    "--accent": "oklch(0.3 0.06 280)",
    "--accent-foreground": "oklch(0.96 0.008 265)",
    "--border": "oklch(1 0 0 / 10%)",
    "--input": "oklch(1 0 0 / 12%)",
    "--ring": "#7ab2ff",
    "--brand": "#7ab2ff",
    "--brand-foreground": "oklch(0.16 0.03 265)",
    "--brand-soft": "#1e2849",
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

    for (const property of Object.keys(APPEARANCE_TOKENS.day)) {
      root.style.removeProperty(property);
    }
    if (mode === "day") return;

    for (const [property, value] of Object.entries(APPEARANCE_TOKENS[mode])) {
      root.style.setProperty(property, value);
    }
  }, [theme]);

  return null;
}

export function AppProviders({
  children,
  initialLocale,
  initialCountryCode,
}: {
  children: ReactNode;
  initialLocale: string;
  initialCountryCode: string;
}) {
  // A request-scoped instance makes SSR and hydration use the exact same
  // locale. It avoids mutating a process-wide i18next singleton between users.
  const i18n = useMemo(() => createStorefrontI18n(initialLocale), [initialLocale]);

  return (
    <I18nextProvider i18n={i18n}>
      <ThemeProvider
        attribute="class"
        defaultTheme="day"
        themes={["day", "sunset", "night"]}
        enableSystem={false}
        disableTransitionOnChange={false}
      >
        <AppearanceSync />
        <LangSync>
          <CommerceProvider initialCountryCode={initialCountryCode}>
            {children}
            <DeferredCommerceEffects />
          </CommerceProvider>
        </LangSync>
      </ThemeProvider>
    </I18nextProvider>
  );
}
