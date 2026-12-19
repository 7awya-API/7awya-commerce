import type { CSSProperties } from "react";

import { useLanguage } from "@/hooks/use-language";
import { MASTHEAD_TAGLINES, type Tagline } from "@/lib/brand-taglines";

/**
 * Static brand backdrop: a native, image-free scene (CSS gradients and grid)
 * with the vector Hawiya symbol and one campaign line. No animation, no
 * timers, no observers and no raster artwork: zero main-thread cost after
 * first paint. Static hero artwork can be layered on later through the
 * `--gt-live-image` custom property without touching this component.
 */
const LIVING_CSS = `
.gt-live{position:relative;isolation:isolate;overflow:hidden;background:#050b1a;contain:layout paint;aspect-ratio:2/1;max-height:260px;width:100%}
.gt-live__scene{position:absolute;inset:0;pointer-events:none;user-select:none;background:var(--gt-live-image,none) center/cover no-repeat,radial-gradient(60% 70% at 20% 10%,rgb(242 106 33/.34),transparent 60%),radial-gradient(50% 60% at 90% 90%,rgb(255 177 127/.18),transparent 60%),linear-gradient(160deg,#171310,#050403 70%)}
.gt-live__grid{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgb(255 177 127/.16) 1px,transparent 1px),linear-gradient(90deg,rgb(255 177 127/.16) 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(#000,transparent 85%);opacity:.5}
.gt-live__scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(var(--gt-live-dir,270deg),rgb(23 19 16/.78) 0%,rgb(23 19 16/.42) 42%,rgb(3 10 32/0) 70%),linear-gradient(0deg,rgb(23 19 16/.55),transparent 45%)}
.gt-live__mark{position:absolute;bottom:10%;inset-inline-end:6%;height:72%;width:auto;aspect-ratio:1;pointer-events:none;user-select:none;filter:drop-shadow(0 14px 22px rgb(0 8 30/.55))}
.gt-live__halo{position:absolute;bottom:6%;inset-inline-end:10%;width:30%;height:14%;border-radius:50%;background:radial-gradient(closest-side,rgb(242 106 33/.55),transparent);pointer-events:none}
.gt-live__copy{position:absolute;inset-block:0;inset-inline-start:0;width:58%;display:flex;flex-direction:column;justify-content:center;gap:6px;padding-inline:16px;color:#fff}
.gt-live__eyebrow{display:inline-flex;align-items:center;gap:6px;width:max-content;max-width:100%;font:900 9px/1 system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#ffb17f;padding:5px 9px;border-radius:999px;background:rgb(255 255 255/.09);border:1px solid rgb(242 106 33/.32)}
.gt-live__eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:#f26a21;box-shadow:0 0 8px #f26a21}
.gt-live__line{margin:0;font-weight:900;font-size:clamp(15px,4.6vw,21px);line-height:1.35;text-wrap:balance;text-shadow:0 2px 14px rgb(0 0 0/.85)}
.gt-live__line b{background:linear-gradient(90deg,#fffaf6,#ffb17f 52%,#f26a21);-webkit-background-clip:text;background-clip:text;color:transparent}
`;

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
  className = "",
  dataAttrs,
}: {
  lines: readonly Tagline[];
  eyebrow?: string;
  /** Kept for call-site compatibility; the backdrop no longer rotates. */
  intervalMs?: number;
  priority?: boolean;
  className?: string;
  dataAttrs?: Record<string, string | boolean>;
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const line = lines[0];
  const text = line ? (arabic ? line.ar : line.en) : "";
  const style = { "--gt-live-dir": arabic ? "270deg" : "90deg" } as CSSProperties;

  return (
    <div className={`gt-live ${className}`} style={style} {...dataAttrs}>
      <style>{LIVING_CSS}</style>
      <span className="gt-live__scene" aria-hidden />
      <span className="gt-live__grid" aria-hidden />
      <span className="gt-live__scrim" aria-hidden />
      <span className="gt-live__halo" aria-hidden />
      <svg className="gt-live__mark" viewBox="0 0 120 120" aria-hidden focusable="false">
        <path fill="#f26a21" d="M24 20H44V54H76V20H96V100H76V66H44V100H24Z" />
        <rect x="100" y="8" width="12" height="12" rx="2" fill="#f26a21" />
      </svg>
      <div className="gt-live__copy" dir={arabic ? "rtl" : "ltr"}>
        <span className="gt-live__eyebrow">{eyebrow}</span>
        <p className="gt-live__line">{emphasize(text)}</p>
      </div>
    </div>
  );
}

/** Mobile home masthead: native Hawiya scene with a static campaign line. */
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
