import { Languages } from "lucide-react";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { locale, setLang } = useLanguage();
  const { country } = useCountry();
  const currentIsEnglish = locale.toLowerCase().startsWith("en");
  const marketIsEnglish = country.uiLocale.toLowerCase().startsWith("en");
  const target = currentIsEnglish ? (marketIsEnglish ? "ar" : country.uiLocale) : "en";
  const targetIsEnglish = target === "en";
  const code = targetIsEnglish ? "EN" : target.split("-")[0].toUpperCase();
  const label = targetIsEnglish
    ? "English"
    : target === "ar"
      ? "العربية"
      : country.languageNativeName;
  const ariaLabel = targetIsEnglish
    ? "Switch the storefront to English"
    : `Switch the storefront to ${label}`;

  return (
    <button
      type="button"
      onClick={() => void setLang(target)}
      aria-label={ariaLabel}
      title={ariaLabel}
      className={`group inline-flex h-9 shrink-0 items-center rounded-full border border-hairline bg-background/80 font-bold shadow-sm backdrop-blur transition-all hover:-translate-y-px hover:border-gold/45 hover:bg-surface hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/35 ${
        compact ? "gap-1.5 px-2" : "gap-2 px-3"
      }`}
    >
      <span className="grid h-6 w-6 place-items-center rounded-full bg-neutral-950 text-white transition-transform group-hover:rotate-6 dark:bg-amber-300 dark:text-neutral-950">
        <Languages className="h-3.5 w-3.5" aria-hidden />
      </span>
      {!compact && <span className="max-w-28 truncate text-xs text-foreground">{label}</span>}
      <span className="rounded-full bg-gold/10 px-1.5 py-0.5 text-[9px] font-black tracking-[0.12em] text-blue-800 dark:text-blue-200">
        {code}
      </span>
    </button>
  );
}
