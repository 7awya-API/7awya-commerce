import { useTheme } from "next-themes";
import { Moon, Sun, Sunset } from "lucide-react";
import { useEffect, useState } from "react";
import { useLanguage } from "@/hooks/use-language";
import { cn } from "@/lib/utils";

type AppearanceMode = "day" | "sunset" | "night";

const MODES: AppearanceMode[] = ["day", "sunset", "night"];

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, setTheme } = useTheme();
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  const mode: AppearanceMode = MODES.includes(theme as AppearanceMode)
    ? (theme as AppearanceMode)
    : "day";
  const nextMode = MODES[(MODES.indexOf(mode) + 1) % MODES.length];
  const label = {
    day: arabic ? "نهاري" : "Day",
    sunset: arabic ? "غروب" : "Sunset",
    night: arabic ? "ليلي" : "Night",
  }[mode];
  const nextLabel = {
    day: arabic ? "نهاري" : "Day",
    sunset: arabic ? "غروب" : "Sunset",
    night: arabic ? "ليلي" : "Night",
  }[nextMode];
  const Icon = mode === "day" ? Sun : mode === "sunset" ? Sunset : Moon;

  return (
    <button
      type="button"
      data-appearance-toggle
      data-appearance-mode={mounted ? mode : "day"}
      aria-label={
        arabic
          ? `الوضع الحالي ${label}. تغيير إلى ${nextLabel}`
          : `${label} mode. Switch to ${nextLabel}`
      }
      title={arabic ? `المظهر: ${label}` : `Appearance: ${label}`}
      onClick={() => setTheme(nextMode)}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-neutral-200 bg-white text-neutral-800 shadow-sm transition-[border-color,background-color,box-shadow,transform] active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f26a21]/30",
        compact ? "w-11 px-0" : "min-w-[78px] px-2.5",
      )}
    >
      <Icon className="h-4 w-4 shrink-0" aria-hidden />
      {!compact ? (
        <span className="text-[10px] font-black">{mounted ? label : arabic ? "نهاري" : "Day"}</span>
      ) : null}
    </button>
  );
}
