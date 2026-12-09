import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";

/** Static announcement ribbon: no continuous movement or cloned marquee track. */
export function AnnouncementMarquee() {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);
  const direction = copy.dir;

  return (
    <div
      className="border-b border-white/10 bg-[#0d1911] text-white"
      role="region"
      aria-label={copy.marqueeMessages[0]}
      data-static-announcement
    >
      <div
        className="mx-auto flex min-h-10 max-w-7xl items-center gap-3 px-3 py-1.5 sm:px-6 lg:px-8"
      >
        <span
          className="inline-flex h-6 shrink-0 items-center rounded-full border border-[#2b784d]/50 bg-[#2b784d]/20 px-2.5 text-[10px] font-extrabold tracking-wide text-[#d9eadc]"
        >
          <span className="me-1.5 h-1.5 w-1.5 rounded-full bg-[#b84742]" aria-hidden />
          {copy.marqueeBadge}
        </span>
        <p
          dir={direction}
          className="min-w-0 flex-1 whitespace-normal text-[11px] font-semibold leading-5 text-white/85 sm:text-xs"
        >
          {copy.marqueeMessages.join("   •   ")}
        </p>
      </div>
    </div>
  );
}
