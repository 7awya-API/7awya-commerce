import { Languages } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function LanguageToggle({ compact = false }: { compact?: boolean }) {
  const { locale, setLang } = useLanguage();
  const english = locale.toLowerCase().startsWith("en");
  const target = english ? "ar" : "en";
  const ariaLabel = english ? "تغيير لغة المتجر إلى العربية" : "Switch the storefront to English";

  return (
    <button
      type="button"
      onClick={() => void setLang(target)}
      aria-label={ariaLabel}
      title={ariaLabel}
      data-global-language-toggle
      className={`group inline-flex h-11 shrink-0 items-center rounded-full border border-hairline bg-background/95 font-black shadow-sm backdrop-blur transition-all hover:-translate-y-px hover:border-brand/40 hover:bg-surface hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 ${
        compact ? "gap-1 px-2" : "gap-2 px-3"
      }`}
    >
      {!compact ? (
        <span className="grid h-6 w-6 place-items-center rounded-full bg-[#07162d] text-white">
          <Languages className="h-3.5 w-3.5" aria-hidden />
        </span>
      ) : null}
      <span className="inline-flex items-center gap-1 text-[10px] tracking-[0.08em]" dir="ltr">
        <span
          data-language-active={english ? undefined : "true"}
          className={english ? "text-muted-foreground" : "text-[#1769e0]"}
        >
          AR
        </span>
        <span className="text-neutral-300" aria-hidden>
          |
        </span>
        <span
          data-language-active={english ? "true" : undefined}
          className={english ? "text-[#1769e0]" : "text-muted-foreground"}
        >
          EN
        </span>
      </span>
    </button>
  );
}
