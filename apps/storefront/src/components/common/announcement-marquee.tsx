import { useEffect, useRef } from "react";

import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";

const MARQUEE_FALLBACK_DURATION_SECONDS = 58;
const MARQUEE_SPEED_PX_PER_SECOND = 48;
const MARQUEE_MIN_DURATION_SECONDS = 18;

function MarqueeGroup({
  messages,
  dir,
  hidden = false,
  primary = false,
}: {
  messages: string[];
  dir: "rtl" | "ltr";
  hidden?: boolean;
  primary?: boolean;
}) {
  return (
    <div
      data-garhy-marquee-group={primary ? "primary" : "clone"}
      className="flex min-w-max shrink-0 items-center"
      aria-hidden={hidden || undefined}
    >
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
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const primaryGroup = track?.querySelector<HTMLElement>(
      '[data-garhy-marquee-group="primary"]',
    );

    if (!track || !primaryGroup) return;

    const syncMarqueeGeometry = () => {
      const distance = primaryGroup.getBoundingClientRect().width;
      if (!Number.isFinite(distance) || distance <= 0) return;

      const duration = Math.max(
        MARQUEE_MIN_DURATION_SECONDS,
        distance / MARQUEE_SPEED_PX_PER_SECOND,
      );

      track.style.setProperty("--garhy-marquee-shift", `-${distance}px`);
      track.style.setProperty("--garhy-marquee-duration", `${duration}s`);
    };

    syncMarqueeGeometry();

    const resizeObserver = new ResizeObserver(syncMarqueeGeometry);
    resizeObserver.observe(primaryGroup);

    document.fonts?.ready.then(syncMarqueeGeometry).catch(() => undefined);

    return () => resizeObserver.disconnect();
  }, [locale]);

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
            ref={trackRef}
            data-garhy-launch-marquee
            dir="ltr"
            className="flex w-max items-center gap-0 will-change-transform"
            style={{
              animation: `garhy-launch-marquee var(--garhy-marquee-duration, ${MARQUEE_FALLBACK_DURATION_SECONDS}s) linear infinite`,
            }}
          >
            <MarqueeGroup messages={copy.marqueeMessages} dir={copy.dir} primary />
            <MarqueeGroup messages={copy.marqueeMessages} dir={copy.dir} hidden />
          </div>
        </div>
      </div>

      <style>{`
        @keyframes garhy-launch-marquee {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(var(--garhy-marquee-shift, -50%), 0, 0); }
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
