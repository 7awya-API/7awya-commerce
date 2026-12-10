/** HΛW¥A STORE symbol: a clean H monogram with restrained Italian tricolour detail. */
const H_PATH = "M27 20H43V51H77V20H93V100H77V66H43V100H27Z";

export function BrandMark({ className = "", title }: { className?: string; title?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`hawiya-mark ${className}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect width="120" height="120" rx="24" fill="#2b784d" />
      <path d={H_PATH} fill="#FFFFFF" />
      <rect x="0" y="111" width="120" height="9" rx="0" fill="#b84742" />
    </svg>
  );
}

/** "HΛW¥A STORE" wordmark. Colour follows currentColor. */
export function BrandWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 260 44"
      className={`hawiya-wordmark ${className}`}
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
        HΛW¥A STORE
      </text>
    </svg>
  );
}
