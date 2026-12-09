import { useEffect, useRef, useState, type CSSProperties } from "react";

import { useLanguage } from "@/hooks/use-language";
import { MASTHEAD_TAGLINES, type Tagline } from "@/lib/brand-taglines";

/**
 * Living backdrop: a native, image-free scene (CSS gradients and grid) with a
 * vector Hawiya symbol floating on top and rotating campaign lines. GPU-only
 * motion (transform/opacity); honours reduced motion; pauses while off-screen
 * or in a hidden tab. No raster artwork is loaded.
 */
const LIVING_CSS = `
.gt-live{position:relative;isolation:isolate;overflow:hidden;background:#050b1a;contain:layout paint;aspect-ratio:2/1;max-height:260px;width:100%}
.gt-live[data-paused] *{animation-play-state:paused!important}
.gt-live__scene{position:absolute;inset:-6%;width:112%;height:112%;pointer-events:none;user-select:none;will-change:transform;background:radial-gradient(60% 70% at 20% 10%,rgb(242 106 33/.34),transparent 60%),radial-gradient(50% 60% at 90% 90%,rgb(255 177 127/.18),transparent 60%),linear-gradient(160deg,#171310,#050403 70%);animation:gt-kb 22s ease-in-out infinite alternate}
.gt-live__grid{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgb(255 177 127/.16) 1px,transparent 1px),linear-gradient(90deg,rgb(255 177 127/.16) 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(#000,transparent 85%);opacity:.5}
.gt-live__scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(var(--gt-live-dir,270deg),rgb(23 19 16/.78) 0%,rgb(23 19 16/.42) 42%,rgb(3 10 32/0) 70%),linear-gradient(0deg,rgb(23 19 16/.55),transparent 45%)}
.gt-live__sweep{position:absolute;inset:-50% -30%;pointer-events:none;background:linear-gradient(105deg,transparent 42%,rgb(242 106 33/.16) 49%,rgb(255 255 255/.28) 50%,rgb(242 106 33/.16) 51%,transparent 58%);mix-blend-mode:screen;animation:gt-sweep 7.5s cubic-bezier(.45,.05,.25,1) infinite}
.gt-live__dots{position:absolute;inset:0;pointer-events:none}
.gt-live__dots i{position:absolute;bottom:-6px;width:3px;height:3px;border-radius:999px;background:#c9dfce;box-shadow:0 0 8px #2b784d;opacity:0;animation:gt-rise 6s linear infinite}
.gt-live__mark{position:absolute;bottom:10%;inset-inline-end:6%;height:72%;width:auto;aspect-ratio:1;pointer-events:none;user-select:none;filter:drop-shadow(0 14px 22px rgb(0 8 30/.55));will-change:transform;animation:gt-float 4.8s ease-in-out infinite}
.gt-live__halo{position:absolute;bottom:6%;inset-inline-end:10%;width:30%;height:14%;border-radius:50%;background:radial-gradient(closest-side,rgb(242 106 33/.55),transparent);filter:blur(6px);animation:gt-halo 4.8s ease-in-out infinite;pointer-events:none}
.gt-live__copy{position:absolute;inset-block:0;inset-inline-start:0;width:58%;display:flex;flex-direction:column;justify-content:center;gap:6px;padding-inline:16px;color:#fff}
.gt-live__eyebrow{display:inline-flex;align-items:center;gap:6px;width:max-content;max-width:100%;font:900 9px/1 system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#c9dfce;padding:5px 9px;border-radius:999px;background:rgb(255 255 255/.09);border:1px solid rgb(242 106 33/.32)}
.gt-live__eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:#2b784d;box-shadow:0 0 8px #2b784d;animation:gt-pulse 1.8s ease-in-out infinite}
.gt-live__line{margin:0;font-weight:900;font-size:clamp(15px,4.6vw,21px);line-height:1.35;text-wrap:balance;text-shadow:0 2px 14px rgb(0 0 0/.85);animation:gt-line-in .7s cubic-bezier(.2,.8,.2,1) both}
.gt-live__line b{background:linear-gradient(90deg,#fffaf6,#c9dfce 52%,#2b784d);-webkit-background-clip:text;background-clip:text;color:transparent}
@keyframes gt-kb{from{transform:scale(1.04)}to{transform:scale(1.12)}}
@keyframes gt-sweep{0%{transform:translateX(-60%)}60%,100%{transform:translateX(60%)}}
@keyframes gt-rise{0%{transform:translateY(0);opacity:0}15%{opacity:.9}100%{transform:translateY(-230px);opacity:0}}
@keyframes gt-float{0%,100%{transform:translateY(0) rotate(-1.5deg)}50%{transform:translateY(-6%) rotate(1.5deg)}}
@keyframes gt-halo{0%,100%{transform:scale(1);opacity:.9}50%{transform:scale(.82);opacity:.55}}
@keyframes gt-pulse{50%{opacity:.35}}
@keyframes gt-line-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){.gt-live *{animation:none!important}}
`;

const DOTS = [8, 22, 37, 52, 68, 84];
const BRAND_NAME = "HΛW¥Λ STORE";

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

export function LivingBackdrop({
  lines,
  eyebrow = BRAND_NAME,
  intervalMs = 4800,
  className = "",
  dataAttrs,
}: {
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

  useEffect(() => {
    if (lines.length < 2 || !visible) return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(
      () => setIndex((value) => (value + 1) % lines.length),
      intervalMs,
    );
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
      <span className="gt-live__scene" aria-hidden />
      <span className="gt-live__grid" aria-hidden />
      <span className="gt-live__scrim" aria-hidden />
      <span className="gt-live__sweep" aria-hidden />
      <span className="gt-live__dots" aria-hidden>
        {DOTS.map((left, i) => (
          <i
            key={left}
            style={{ insetInlineStart: `${left}%`, animationDelay: `${(i * 0.97) % 6}s` }}
          />
        ))}
      </span>
      <span className="gt-live__halo" aria-hidden />
      <svg className="gt-live__mark" viewBox="0 0 120 120" aria-hidden focusable="false">
        <defs>
          <linearGradient id="gt-live-hg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#2b784d" />
            <stop offset="1" stopColor="#2b784d" />
          </linearGradient>
        </defs>
        <path fill="url(#gt-live-hg)" d="M24 20H44V54H76V20H96V100H76V66H44V100H24Z" />
        <rect x="100" y="8" width="12" height="12" rx="2" fill="#2b784d" />
      </svg>
      <div className="gt-live__copy" dir={arabic ? "rtl" : "ltr"}>
        <span className="gt-live__eyebrow">{eyebrow}</span>
        <p key={`${lang}-${index}`} className="gt-live__line" aria-live="off">
          {emphasize(text)}
        </p>
      </div>
    </div>
  );
}

/** Mobile home masthead: native Hawiya scene with rotating campaign lines. */
export function LivingMasthead() {
  return (
    <LivingBackdrop
      priority
      lines={MASTHEAD_TAGLINES}
      className="md:hidden"
      dataAttrs={{ "data-mobile-masthead-artwork": true, "data-living-masthead": true }}
    />
  );
}
