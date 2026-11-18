import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useLanguage } from "@/hooks/use-language";
import { MASTHEAD_TAGLINES, type Tagline } from "@/lib/brand-taglines";

/**
 * Living backdrop: layered, GPU-only motion (transform/opacity) over compressed
 * WebP scenes, with the GT next-gen cart floating on top and rotating campaign
 * lines. No libraries, no video, no layout shift; honours reduced motion,
 * pauses while off-screen or in a hidden tab, and defers the secondary scene
 * until the browser is idle. Artwork is restored at build time by
 * scripts/restore-brand-assets.mjs.
 */
const LIVING_CSS = `
.gt-live{position:relative;isolation:isolate;overflow:hidden;background:#06122e;contain:layout paint;aspect-ratio:2/1;max-height:260px;width:100%}
.gt-live[data-paused] *{animation-play-state:paused!important}
.gt-live__bg{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;pointer-events:none;user-select:none;will-change:transform;animation:gt-kb 22s ease-in-out infinite alternate}
.gt-live__bg--b{opacity:0;animation:gt-kb 22s ease-in-out infinite alternate-reverse,gt-xfade 18s ease-in-out infinite}
.gt-live__scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(var(--gt-live-dir,270deg),rgb(3 10 32/.78) 0%,rgb(3 10 32/.42) 42%,rgb(3 10 32/0) 70%),linear-gradient(0deg,rgb(3 10 32/.55),transparent 45%)}
.gt-live__sweep{position:absolute;inset:-50% -30%;pointer-events:none;background:linear-gradient(105deg,transparent 42%,rgb(140 200 255/.16) 49%,rgb(255 255 255/.28) 50%,rgb(140 200 255/.16) 51%,transparent 58%);mix-blend-mode:screen;animation:gt-sweep 7.5s cubic-bezier(.45,.05,.25,1) infinite}
.gt-live__dots{position:absolute;inset:0;pointer-events:none}
.gt-live__dots i{position:absolute;bottom:-6px;width:3px;height:3px;border-radius:999px;background:#9fd2ff;box-shadow:0 0 8px #5aa2ff;opacity:0;animation:gt-rise 6s linear infinite}
.gt-live__cart{position:absolute;bottom:4%;inset-inline-end:3%;height:92%;width:auto;pointer-events:none;user-select:none;filter:drop-shadow(0 14px 22px rgb(0 8 30/.55));will-change:transform;animation:gt-float 4.8s ease-in-out infinite}
.gt-live__halo{position:absolute;bottom:3%;inset-inline-end:9%;width:34%;height:16%;border-radius:50%;background:radial-gradient(closest-side,rgb(80 170 255/.55),transparent);filter:blur(6px);animation:gt-halo 4.8s ease-in-out infinite;pointer-events:none}
.gt-live__copy{position:absolute;inset-block:0;inset-inline-start:0;width:58%;display:flex;flex-direction:column;justify-content:center;gap:6px;padding-inline:16px;color:#fff}
.gt-live__eyebrow{display:inline-flex;align-items:center;gap:6px;width:max-content;max-width:100%;font:900 9px/1 system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#bfe4ff;padding:5px 9px;border-radius:999px;background:rgb(255 255 255/.09);border:1px solid rgb(159 210 255/.32)}
.gt-live__eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:#3df0ff;box-shadow:0 0 8px #3df0ff;animation:gt-pulse 1.8s ease-in-out infinite}
.gt-live__line{margin:0;font-weight:900;font-size:clamp(15px,4.6vw,21px);line-height:1.35;text-wrap:balance;text-shadow:0 2px 14px rgb(0 10 40/.85);animation:gt-line-in .7s cubic-bezier(.2,.8,.2,1) both}
.gt-live__line b{background:linear-gradient(90deg,#ffe066,#ffd23f 40%,#7fd4ff);-webkit-background-clip:text;background-clip:text;color:transparent}
@keyframes gt-kb{from{transform:scale(1) translate3d(0,0,0)}to{transform:scale(1.08) translate3d(-1.5%,-1%,0)}}
@keyframes gt-xfade{0%,38%{opacity:0}50%,88%{opacity:1}100%{opacity:0}}
@keyframes gt-sweep{0%{transform:translateX(-60%)}60%,100%{transform:translateX(60%)}}
@keyframes gt-rise{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-230px);opacity:0}}
@keyframes gt-float{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-6%) rotate(1.5deg)}}
@keyframes gt-halo{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(.82);opacity:.55}}
@keyframes gt-pulse{50%{opacity:.35}}
@keyframes gt-line-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.gt-live *{animation:none!important}.gt-live__bg--b{opacity:0}}
`;

const DOTS = [8, 22, 37, 52, 68, 84];

function emphasize(text: string) {
  // Highlight the final clause (after the ellipsis or full stop) for rhythm.
  const cut = Math.max(text.lastIndexOf("…"), text.indexOf(". ") > 0 ? text.indexOf(". ") + 1 : -1);
  if (cut <= 0 || cut >= text.length - 2) return text;
  return (
    <>
      {text.slice(0, cut + 1)} <b>{text.slice(cut + 1).trim()}</b>
    </>
  );
}

function whenIdle(callback: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const handle = window.requestIdleCallback(callback, { timeout: 2500 });
    return () => window.cancelIdleCallback(handle);
  }
  const handle = window.setTimeout(callback, 1200);
  return () => window.clearTimeout(handle);
}

export function LivingBackdrop({
  primarySrc,
  secondarySrc,
  lines,
  eyebrow = "SUPER Store",
  intervalMs = 4800,
  priority = false,
  className = "",
  dataAttrs,
}: {
  primarySrc: string;
  secondarySrc?: string;
  lines: readonly Tagline[];
  eyebrow?: string;
  intervalMs?: number;
  priority?: boolean;
  className?: string;
  dataAttrs?: Record<string, string | boolean>;
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const rootRef = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(true);
  const [secondaryReady, setSecondaryReady] = useState(false);

  // Pause every animation while the backdrop is off-screen or the tab is hidden.
  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    let onScreen = true;
    const sync = () => setVisible(onScreen && document.visibilityState === "visible");
    const observer =
      typeof IntersectionObserver === "function"
        ? new IntersectionObserver(([entry]) => {
            onScreen = Boolean(entry?.isIntersecting);
            sync();
          })
        : null;
    observer?.observe(node);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);

  // The secondary scene never competes with the primary image or LCP.
  useEffect(() => {
    if (!secondarySrc) return;
    let cancelIdle: (() => void) | undefined;
    const start = () => {
      cancelIdle = whenIdle(() => setSecondaryReady(true));
    };
    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });
    return () => {
      window.removeEventListener("load", start);
      cancelIdle?.();
    };
  }, [secondarySrc]);

  useEffect(() => {
    if (lines.length < 2 || !visible) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % lines.length), intervalMs);
    return () => window.clearInterval(timer);
  }, [lines.length, intervalMs, visible]);

  const line = lines[index] ?? lines[0];
  const text = line ? (arabic ? line.ar : line.en) : "";
  const style = { "--gt-live-dir": arabic ? "270deg" : "90deg" } as CSSProperties;

  return (
    <div
      ref={rootRef}
      className={`gt-live ${className}`}
      style={style}
      data-paused={visible ? undefined : ""}
      {...dataAttrs}
    >
      <style>{LIVING_CSS}</style>
      <img
        className="gt-live__bg"
        src={primarySrc}
        alt=""
        width={1200}
        height={600}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        draggable={false}
      />
      {secondarySrc && secondaryReady ? (
        <img
          className="gt-live__bg gt-live__bg--b"
          src={secondarySrc}
          alt=""
          width={1200}
          height={600}
          decoding="async"
          fetchPriority="low"
          draggable={false}
        />
      ) : null}
      <span className="gt-live__scrim" aria-hidden />
      <span className="gt-live__sweep" aria-hidden />
      <span className="gt-live__dots" aria-hidden>
        {DOTS.map((left, i) => (
          <i key={left} style={{ insetInlineStart: `${left}%`, animationDelay: `${(i * 0.97) % 6}s` }} />
        ))}
      </span>
      <span className="gt-live__halo" aria-hidden />
      <img
        className="gt-live__cart"
        src="/assets/garhy-cart-3d.webp"
        alt=""
        width={640}
        height={622}
        decoding="async"
        loading={priority ? "eager" : "lazy"}
        fetchPriority="low"
        draggable={false}
      />
      <div className="gt-live__copy" dir={arabic ? "rtl" : "ltr"}>
        <span className="gt-live__eyebrow">{eyebrow}</span>
        <p key={`${lang}-${index}`} className="gt-live__line" aria-live="off">
          {emphasize(text)}
        </p>
      </div>
    </div>
  );
}

/** Mobile home masthead: day ⇄ night scenes with rotating campaign lines. */
export function LivingMasthead() {
  return (
    <LivingBackdrop
      priority
      primarySrc="/assets/gt-mobile-header-hd.webp"
      secondarySrc="/assets/gt-hero-night.webp"
      lines={MASTHEAD_TAGLINES}
      className="md:hidden"
      dataAttrs={{ "data-mobile-masthead-artwork": true, "data-living-masthead": true }}
    />
  );
}
