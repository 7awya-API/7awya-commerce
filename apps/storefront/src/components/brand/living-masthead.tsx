import type { CSSProperties } from "react";

import { BrandMark } from "@/components/common/brand-mark";
import { useLanguage } from "@/hooks/use-language";
import { MASTHEAD_TAGLINES, type Tagline } from "@/lib/brand-taglines";

/**
 * Static, image-free mobile masthead. It uses one fixed campaign line, CSS
 * gradients and the canonical HΛW¥A mark. No timers, animation frames or
 * continuous transforms are used by this visual.
 */
const MASTHEAD_CSS = `
.gt-live{position:relative;isolation:isolate;overflow:hidden;background:#0d1911;contain:layout paint;aspect-ratio:2/1;max-height:260px;width:100%}
.gt-live__scene{position:absolute;inset:0;pointer-events:none;user-select:none;background:radial-gradient(60% 70% at 20% 10%,rgb(43 120 77/.28),transparent 60%),radial-gradient(50% 60% at 90% 90%,rgb(184 71 66/.13),transparent 60%),linear-gradient(160deg,#173b26,#0d1911 70%)}
.gt-live__grid{position:absolute;inset:0;pointer-events:none;background-image:linear-gradient(rgb(201 223 206/.12) 1px,transparent 1px),linear-gradient(90deg,rgb(201 223 206/.12) 1px,transparent 1px);background-size:34px 34px;mask-image:linear-gradient(#000,transparent 85%);opacity:.42}
.gt-live__scrim{position:absolute;inset:0;pointer-events:none;background:linear-gradient(var(--gt-live-dir,270deg),rgb(13 25 17/.88) 0%,rgb(23 59 38/.55) 42%,rgb(3 10 32/0) 70%),linear-gradient(0deg,rgb(13 25 17/.45),transparent 45%)}
.gt-live__mark{position:absolute;bottom:10%;inset-inline-end:6%;height:72%;width:auto;aspect-ratio:1;pointer-events:none;user-select:none;filter:drop-shadow(0 14px 22px rgb(0 8 30/.38))}
.gt-live__copy{position:absolute;inset-block:0;inset-inline-start:0;width:58%;display:flex;flex-direction:column;justify-content:center;gap:6px;padding-inline:16px;color:#fff}
.gt-live__eyebrow{display:inline-flex;align-items:center;gap:6px;width:max-content;max-width:100%;font:900 9px/1 system-ui,sans-serif;letter-spacing:.22em;text-transform:uppercase;color:#c9dfce;padding:5px 9px;border-radius:999px;background:rgb(255 255 255/.09);border:1px solid rgb(43 120 77/.34)}
.gt-live__eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:#b84742}
.gt-live__line{margin:0;font-weight:900;font-size:clamp(15px,4.6vw,21px);line-height:1.35;text-wrap:balance;text-shadow:0 2px 14px rgb(0 0 0/.85)}
.gt-live__line b{background:linear-gradient(90deg,#f4f8f4,#c9dfce 52%,#2b784d);-webkit-background-clip:text;background-clip:text;color:transparent}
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
  className?: string;
  dataAttrs?: Record<string, string | boolean>;
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const line = lines[0];
  const text = line ? (arabic ? line.ar : line.en) : "";
  const style = { "--gt-live-dir": arabic ? "270deg" : "90deg" } as CSSProperties;

  return (
    <div
      className={`gt-live ${className}`}
      style={style}
      {...dataAttrs}
      data-static-masthead
    >
      <style>{MASTHEAD_CSS}</style>
      <span className="gt-live__scene" aria-hidden />
      <span className="gt-live__grid" aria-hidden />
      <span className="gt-live__scrim" aria-hidden />
      <BrandMark className="gt-live__mark" />
      <div className="gt-live__copy" dir={arabic ? "rtl" : "ltr"}>
        <span className="gt-live__eyebrow">{eyebrow}</span>
        <p className="gt-live__line" aria-live="off">
          {emphasize(text)}
        </p>
      </div>
    </div>
  );
}

/** Static mobile home masthead. */
export function LivingMasthead() {
  return (
    <LivingBackdrop
      lines={MASTHEAD_TAGLINES}
      className="md:hidden"
      dataAttrs={{ "data-mobile-masthead-artwork": true, "data-living-masthead": true }}
    />
  );
}
