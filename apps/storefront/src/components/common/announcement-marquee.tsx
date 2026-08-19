import { useEffect, useRef, useState } from "react";

import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";

const MARQUEE_SPEED_PX_PER_SECOND = 48;
const MARQUEE_MAX_FRAME_DELTA_MS = 80;
const MARQUEE_SEPARATOR = "   •   ";
const MARQUEE_BIDI_END = "\u2069";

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
  const isolateStart = dir === "rtl" ? "\u2067" : "\u2066";
  const cycleText = `${messages
    .map((message) => `${isolateStart}${message}${MARQUEE_BIDI_END}`)
    .join(MARQUEE_SEPARATOR)}${MARQUEE_SEPARATOR}`;

  return (
    <span
      data-garhy-marquee-group={primary ? "primary" : "clone"}
      dir="ltr"
      aria-hidden={hidden || undefined}
      className="inline-block shrink-0 whitespace-nowrap text-[11px] font-semibold text-white/82 sm:text-xs"
    >
      {cycleText}
    </span>
  );
}

export function AnnouncementMarquee() {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);
  const trackRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    pausedRef.current = paused;
  }, [paused]);

  useEffect(() => {
    const track = trackRef.current;
    const primaryGroup = track?.querySelector<HTMLElement>('[data-garhy-marquee-group="primary"]');

    if (!track || !primaryGroup) return;

    let frameId = 0;
    let distance = 0;
    let offset = 0;
    let lastFrameTime: number | null = null;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const renderOffset = () => {
      track.style.transform = `translate3d(-${offset}px, 0, 0)`;
    };

    const syncMarqueeGeometry = () => {
      const nextDistance = primaryGroup.getBoundingClientRect().width;
      if (!Number.isFinite(nextDistance) || nextDistance <= 0) return;

      distance = nextDistance;
      offset %= distance;
      renderOffset();
    };

    const animate = (time: number) => {
      if (lastFrameTime === null) lastFrameTime = time;

      const elapsedMs = Math.min(time - lastFrameTime, MARQUEE_MAX_FRAME_DELTA_MS);
      lastFrameTime = time;

      if (!pausedRef.current && !reducedMotion.matches && distance > 0 && elapsedMs > 0) {
        offset = (offset + (elapsedMs / 1000) * MARQUEE_SPEED_PX_PER_SECOND) % distance;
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
    resizeObserver?.observe(primaryGroup);

    document.fonts?.ready.then(syncMarqueeGeometry).catch(() => undefined);
    document.addEventListener("visibilitychange", resetFrameClock);
    reducedMotion.addEventListener?.("change", resetFrameClock);
    frameId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(frameId);
      resizeObserver?.disconnect();
      document.removeEventListener("visibilitychange", resetFrameClock);
      reducedMotion.removeEventListener?.("change", resetFrameClock);
    };
  }, [locale]);

  const motionLabel = paused
    ? copy.dir === "rtl"
      ? "استئناف شريط الإعلانات"
      : "Resume announcements"
    : copy.dir === "rtl"
      ? "إيقاف شريط الإعلانات مؤقتًا"
      : "Pause announcements";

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

        <div
          data-garhy-marquee-viewport
          dir="ltr"
          className="min-w-0 flex-1 overflow-hidden text-left [direction:ltr] [mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]"
        >
          <div
            ref={trackRef}
            data-garhy-launch-marquee
            dir="ltr"
            className="flex w-max items-center gap-0 whitespace-nowrap will-change-transform"
          >
            <MarqueeGroup messages={copy.marqueeMessages} dir={copy.dir} primary />
            <MarqueeGroup messages={copy.marqueeMessages} dir={copy.dir} hidden />
            <MarqueeGroup messages={copy.marqueeMessages} dir={copy.dir} hidden />
          </div>
        </div>

        <button
          type="button"
          data-garhy-marquee-toggle
          aria-label={motionLabel}
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
          className="relative z-10 grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/15 bg-white/[0.06] text-[11px] font-black text-white/75 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
        >
          <span aria-hidden="true">{paused ? "▶" : "Ⅱ"}</span>
        </button>
      </div>
    </div>
  );
}
