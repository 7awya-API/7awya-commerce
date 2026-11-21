import { useTheme } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/hooks/use-language";
import { cn } from "@/lib/utils";

type AppearanceMode = "day" | "night";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const mode: AppearanceMode = theme === "night" ? "night" : "day";
  const nextMode: AppearanceMode = mode === "day" ? "night" : "day";
  const label = mode === "day"
    ? (arabic ? "فاتح" : "Light")
    : (arabic ? "داكن" : "Dark");
  const nextLabel = nextMode === "day"
    ? (arabic ? "الفاتح" : "light")
    : (arabic ? "الداكن" : "dark");
  const Icon = mode === "day" ? Sun : Moon;

  return (
    <button
      type="button"
      data-appearance-toggle
      data-appearance-mode={mounted ? mode : "day"}
      aria-label={
        arabic
          ? `المظهر الحالي ${label}. التبديل إلى الوضع ${nextLabel}`
          : `${label} mode. Switch to ${nextLabel} mode`
      }
      title={arabic ? `المظهر: ${label}` : `Appearance: ${label}`}
      aria-pressed={mode === "night"}
      onClick={() => setTheme(nextMode)}
      className={cn(
        "inline-flex h-9 items-center justify-center gap-1.5 rounded-full border border-border bg-card text-card-foreground shadow-sm transition-colors duration-150 active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40",
        compact ? "w-9 px-0" : "min-w-[78px] px-2.5",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      {!compact ? (
        <span className="text-[10px] font-black">{mounted ? label : arabic ? "فاتح" : "Light"}</span>
      ) : null}
    </button>
  );
}
