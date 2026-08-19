import { useEffect, useRef } from "react";

import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";

const MARQUEE_SPEED_PX_PER_SECOND = 48;
const MARQUEE_REDUCED_MOTION_SPEED_PX_PER_SECOND = 24;
const MARQUEE_MAX_FRAME_DELTA_MS = 80;
const MARQUEE_RENDER_COPIES = 3;

export function AnnouncementMarquee() {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const firstCycleStart = track?.querySelector<HTMLElement>(
      '[data-garhy-marquee-copy="0"][data-garhy-marquee-index="0"]',
    );
    const secondCycleStart = track?.querySelector<HTMLElement>(
      '[data-garhy-marquee-copy="1"][data-garhy-marquee-index="0"]',
    );

    if (!track || !firstCycleStart || !secondCycleStart) return;

    let frameId = 0;
    let distance = 0;
    let offset = 0;
    let lastFrameTime: number | null = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const renderOffset = () => {
      track.style.transform = `translate3d(-${offset}px, 0, 0)`;
    };

    const syncMarqueeGeometry = () => {
      const firstRect = firstCycleStart.getBoundingClientRect();
      const secondRect = secondCycleStart.getBoundingClientRect();
      const nextDistance = Math.abs(secondRect.left - firstRect.left);

      if (!Number.isFinite(nextDistance) || nextDistance <= 0) return;

      distance = nextDistance;
      offset %= distance;
      renderOffset();
    };

    const animate = (time: number) => {
      if (lastFrameTime === null) lastFrameTime = time;

      const elapsedMs = Math.min(time - lastFrameTime, MARQUEE_MAX_FRAME_DELTA_MS);
      lastFrameTime = time;

      if (distance > 0 && elapsedMs > 0) {
        const speed = reducedMotion.matches
          ? MARQUEE_REDUCED_MOTION_SPEED_PX_PER_SECOND
          : MARQUEE_SPEED_PX_PER_SECOND;
        offset = (offset + (elapsedMs / 1000) * speed) % distance;
        renderOffset();
      }

      frameId = window.requestAnimationFrame(animate);
    };

    const resetFrameClock = () => {
      lastFrameTime = null;
    };

    syncMarqueeGeometry();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(syncMarqueeGeometry) : null;
    resizeObserver?.observe(track);

    document.fonts?.ready.then(syncMarqueeGeometry).catch(() => undefined);
    document.addEventListener("visibilitychange", resetFrameClock);
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", resetFrameClock);
    };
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
            className="inline-flex w-max items-center gap-0 whitespace-nowrap will-change-transform"
          >
            {Array.from({ length: MARQUEE_RENDER_COPIES }, (_, copyIndex) =>
              copy.marqueeMessages.map((message, index) => (
                <span
                  key={`${copyIndex}-${index}-${message}`}
                  data-garhy-marquee-copy={copyIndex}
                  data-garhy-marquee-index={index}
                  dir={copy.dir}
                  aria-hidden={copyIndex > 0 || undefined}
                  className="inline-flex shrink-0 items-center whitespace-nowrap text-[11px] font-semibold text-white/82 sm:text-xs"
                >
                  <span
                    className="mx-4 h-1 w-1 shrink-0 rounded-full bg-amber-300/90 sm:mx-6"
                    aria-hidden
                  />
                  {message}
                </span>
              )),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
