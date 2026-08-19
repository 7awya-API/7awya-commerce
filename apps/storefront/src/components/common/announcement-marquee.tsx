import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";

const MARQUEE_DURATION_SECONDS = 58;

function MarqueeGroup({
  messages,
  dir,
  hidden = false,
}: {
  messages: string[];
  dir: "rtl" | "ltr";
  hidden?: boolean;
}) {
  return (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {messages.map((message, index) => (
        <span
          key={`${index}-${message}`}
          dir={dir}
          className="inline-flex shrink-0 items-center whitespace-nowrap text-[11px] font-semibold text-white/82 sm:text-xs"
        >
          <span
            className="mx-4 h-1 w-1 shrink-0 rounded-full bg-amber-300/90 sm:mx-6"
            aria-hidden
          />
          {message}
        </span>
      ))}
    </div>
  );
}

export function AnnouncementMarquee() {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);

  return (
    <div
      className="border-b border-white/10 bg-neutral-950 text-white"
      role="region"
      aria-label={copy.marqueeMessages[0]}
    >
      <div className="mx-auto flex min-h-9 max-w-7xl items-center gap-3 overflow-hidden px-3 sm:px-6 lg:px-8">
        <span className="relative z-10 inline-flex h-6 shrink-0 items-center rounded-full border border-amber-300/25 bg-amber-300/10 px-2.5 text-[10px] font-extrabold tracking-wide text-amber-200 shadow-[0_0_18px_rgba(252,211,77,0.08)]">
          <span className="me-1.5 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.8)]" />
          {copy.marqueeBadge}
        </span>

        <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
          <div
            data-garhy-launch-marquee
            dir="ltr"
            className="flex w-max items-center will-change-transform"
            style={{
              animation: `garhy-launch-marquee ${MARQUEE_DURATION_SECONDS}s linear infinite`,
            }}
          >
            <MarqueeGroup messages={copy.marqueeMessages} dir={copy.dir} />
            <MarqueeGroup messages={copy.marqueeMessages} dir={copy.dir} hidden />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes garhy-launch-marquee {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-garhy-launch-marquee] {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
}
