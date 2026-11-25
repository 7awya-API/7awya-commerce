import { useId } from "react";
import { WORDMARK_PATH, WORDMARK_VIEWBOX } from "@/components/common/brand-wordmark-path";

/**
 * The storefront mark: the GT monogram inside its gold orbit on deep navy.
 *
 * This is a reduction of the shipped app icon, not a different drawing. The
 * icon's colours were sampled from the published artwork -- navy #000824
 * lifting to #001F5B, a gold run of #FCD96F / #E2A22D / #8A662B, white #FEFEFE
 * -- and the monogram is cut from Inter at wght 900 so it matches the logotype
 * beside it. The icon's container frame and its HAWYA / STORE lockup are left
 * out on purpose: this mark is drawn as small as 40px in the header, where
 * both would collapse into noise.
 *
 * Drawn inline, so it costs no request and survives with webfonts disabled.
 */
const GT_PATH =
  "M44 79Q38 79 34 77Q30 74 28 70Q25 66 25 60Q25 54 28 50Q30 45 34 43Q39 41 44 41Q47 41 50 42Q52 43 55 45Q57 46 58 49Q59 51 60 54H50Q49 53 49 52Q48 51 48 51Q47 50 46 50Q45 50 44 50Q41 50 39 51Q38 52 37 54Q36 57 36 60Q36 63 37 65Q38 68 39 69Q41 70 44 70Q46 70 47 70Q49 69 50 68Q51 66 51 65L52 65H44V58H60V63Q60 68 58 72Q56 75 52 77Q48 79 44 79Z M62 50V41H95V50H84V79H73V50Z";

export function BrandMark({ className = "", title }: { className?: string; title?: string }) {
  const id = useId();
  return (
    <svg
      viewBox="0 0 120 120"
      className={`super-mark ${className}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <linearGradient id={`${id}-f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#001F5B" />
          <stop offset="1" stopColor="#000824" />
        </linearGradient>
        <linearGradient id={`${id}-g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FCD96F" />
          <stop offset="0.5" stopColor="#E2A22D" />
          <stop offset="1" stopColor="#8A662B" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="26" fill={`url(#${id}-f)`} />
      <ellipse
        cx="60"
        cy="60"
        rx="50"
        ry="23"
        fill="none"
        stroke={`url(#${id}-g)`}
        strokeWidth="7"
        transform="rotate(-20 60 60)"
      />
      <path d={GT_PATH} fill="#FEFEFE" />
    </svg>
  );
}

/**
 * The HΛW¥Λ • $₮O₹Ξ logotype. Colour follows currentColor, so one drawing
 * serves light and dark surfaces. The outlines live in brand-wordmark-path.ts;
 * the comment there explains why this can never be live text.
 */
export function BrandWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox={WORDMARK_VIEWBOX}
      className={`super-wordmark ${className}`}
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <path d={WORDMARK_PATH} />
    </svg>
  );
}
