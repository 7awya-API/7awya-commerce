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

const APPEARANCE_TOKENS: Record<"night", Record<string, string>> = {
  night: {
    "--background": "#080d15",
    "--foreground": "#f4f6fa",
    "--card": "#101a28",
    "--card-foreground": "#f4f6fa",
    "--popover": "#111d2d",
    "--popover-foreground": "#f4f6fa",
    "--primary": "#ff7621",
    "--primary-foreground": "#170b04",
    "--secondary": "#192638",
    "--secondary-foreground": "#f4f6fa",
    "--muted": "#172231",
    "--muted-foreground": "#a6b0bf",
    "--accent": "#321d12",
    "--accent-foreground": "#ffd8c1",
    "--border": "#263448",
    "--input": "#2b3a50",
    "--ring": "#ff7621",
    "--brand": "#ff7621",
    "--brand-foreground": "#170b04",
    "--brand-soft": "#3a2115",
    "--luxury-purple": "#e86c2a",
    "--luxury-purple-soft": "#321c12",
    "--cyan-accent": "#ff9a56",
    "--hairline": "rgb(255 255 255 / 9%)",
    "--surface": "#0c1420",
    "--surface-elevated": "#152235",
    "--sidebar": "#0b1420",
    "--sidebar-foreground": "#f4f6fa",
    "--sidebar-primary": "#ff7621",
    "--sidebar-primary-foreground": "#170b04",
    "--sidebar-accent": "#321d12",
    "--sidebar-accent-foreground": "#ffd8c1",
    "--sidebar-border": "#263448",
    "--sidebar-ring": "#ff7621",
  },
};

function AppearanceSync() {
  const { theme } = useTheme();

  useEffect(() => {
    const mode = "night" as const;
    const root = document.documentElement;
    root.dataset.gtAppearance = mode;
    root.classList.toggle("dark", mode === "night");

    for (const property of Object.keys(APPEARANCE_TOKENS.night)) {
      root.style.removeProperty(property);
    }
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
      defaultTheme="night"
      forcedTheme="night"
      themes={["night"]}
      enableSystem={false}
      disableTransitionOnChange={false}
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
