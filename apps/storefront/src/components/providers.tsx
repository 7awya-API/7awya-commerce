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
    "--background": "#0d1911",
    "--foreground": "#f4f8f4",
    "--card": "#14251a",
    "--card-foreground": "#f4f8f4",
    "--popover": "#14251a",
    "--popover-foreground": "#f4f8f4",
    "--primary": "#2b784d",
    "--primary-foreground": "#ffffff",
    "--secondary": "#1c3022",
    "--secondary-foreground": "#f4f8f4",
    "--muted": "#1b2b20",
    "--muted-foreground": "#b6c5b9",
    "--accent": "#203e2b",
    "--accent-foreground": "#eef6ef",
    "--border": "rgb(219 235 222 / 13%)",
    "--input": "rgb(219 235 222 / 18%)",
    "--ring": "#2b784d",
    "--brand": "#2b784d",
    "--brand-foreground": "#ffffff",
    "--brand-soft": "#1b3826",
    "--luxury-purple": "#b84742",
    "--luxury-purple-soft": "#3c2422",
    "--cyan-accent": "#c9dfce",
    "--hairline": "rgb(255 255 255 / 9%)",
    "--surface": "#0c1420",
    "--surface-elevated": "#152235",
    "--sidebar": "#0b1420",
    "--sidebar-foreground": "#f4f8f4",
    "--sidebar-primary": "#2b784d",
    "--sidebar-primary-foreground": "#ffffff",
    "--sidebar-accent": "#203e2b",
    "--sidebar-accent-foreground": "#eef6ef",
    "--sidebar-border": "rgb(219 235 222 / 13%)",
    "--sidebar-ring": "#2b784d",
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
