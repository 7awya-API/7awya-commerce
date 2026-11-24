import { useId } from "react";

const H_PATH = "M24 20H44V54H76V20H96V100H76V66H44V100H24Z";

/** Hawiya emblem: inline SVG, zero network requests, no legacy artwork. */
export function BrandMark({
  className = "",
  title,
}: {
  className?: string;
  title?: string;
}) {
  const id = useId().replace(/:/g, "");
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
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1769E0" />
          <stop offset="1" stopColor="#0C447C" />
        </linearGradient>
      </defs>
      <rect width="120" height="120" rx="24" fill={`url(#${id}g)`} />
      <path d={H_PATH} fill="#FFFFFF" />
    </svg>
  );
}

/** "Hawiya Store" wordmark. Colour follows currentColor, so it works on light and dark surfaces. */
export function BrandWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 44"
      className={`super-wordmark ${className}`}
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <text
        x="0"
        y="34"
        fontFamily="system-ui, -apple-system, Segoe UI, Arial, sans-serif"
        fontSize="32"
        fontWeight="800"
        letterSpacing="-0.5"
      >
        Hawiya Store
      </text>
    </svg>
  );
}
