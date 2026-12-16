import { useLanguage } from "@/hooks/use-language";
import { MASTHEAD_TAGLINES, type Tagline } from "@/lib/brand-taglines";

const LIVING_CSS = `
.gt-live{position:relative;isolation:isolate;overflow:hidden;background:radial-gradient(65% 90% at 88% 12%,rgb(244 119 33/.24),transparent 58%),linear-gradient(135deg,#17191e 0%,#08090b 72%);contain:paint;width:100%;aspect-ratio:2/1;max-height:260px}
.gt-live__copy{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;gap:8px;padding:clamp(16px,4vw,28px);color:#f2f2f2}
.gt-live__eyebrow{display:inline-flex;align-items:center;gap:7px;width:max-content;max-width:100%;font:900 9px/1 system-ui,sans-serif;letter-spacing:.16em;text-transform:uppercase;color:#ff9b42;padding:6px 10px;border-radius:999px;background:rgb(255 255 255/.06);border:1px solid #303238}
.gt-live__eyebrow::before{content:"";width:6px;height:6px;border-radius:50%;background:#f47721}
.gt-live__line{margin:0;max-width:34ch;font-weight:900;font-size:clamp(15px,4.6vw,21px);line-height:1.35;text-wrap:balance;color:#f2f2f2}
`;

const BRAND_NAME = "HΛW¥A STORE";

export function LivingBackdrop({
  lines,
  eyebrow = BRAND_NAME,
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
  const line = lines[0];
  const text = line ? (arabic ? line.ar : line.en) : "";

  return (
    <div className={`gt-live ${className}`} {...dataAttrs}>
      <style>{LIVING_CSS}</style>
      <div className="gt-live__copy" dir={arabic ? "rtl" : "ltr"}>
        <span className="gt-live__eyebrow">{eyebrow}</span>
        <p className="gt-live__line">{text}</p>
      </div>
    </div>
  );
}

/** Legacy export retained for compatibility; the homepage now uses one hero. */
export function LivingMasthead() {
  return (
    <LivingBackdrop
      lines={MASTHEAD_TAGLINES}
      className="md:hidden"
      dataAttrs={{ "data-mobile-masthead-artwork": true, "data-living-masthead": true }}
    />
  );
}
