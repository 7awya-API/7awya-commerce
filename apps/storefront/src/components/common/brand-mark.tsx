/**
 * Hawiya HGT monogram: H over a GT band, drawn inline so it costs no
 * network request and does not depend on a webfont.
 *
 * Letterforms are Inter Black outlines baked to paths. The browser-tab
 * sizes deliberately use the H on its own — GT is unreadable at 16px —
 * and are served by the favicon routes rather than this component.
 */
const BAND_PATH = "M0 78h120v18a24 24 0 0 1-24 24H24A24 24 0 0 1 0 96z";
const H_PATH = "M37.4 64H51V43.9H69V64H82.6V14H69V33H51V14H37.4Z";
const G_PATH =
  "M47.7 106.3C54.5 106.3 59.4 102.2 59.4 95.1V91.5H47.9V96.5H52.6C52.5 98.8 50.9 100.2 47.8 100.2C44.1 100.2 42.3 97.5 42.3 92.9C42.3 88.4 44.3 85.8 47.8 85.8C50.1 85.8 51.6 86.8 52 88.6H59.1C58.6 83.4 53.8 79.7 47.7 79.7C40.7 79.7 35 84.5 35 93.1C35 101.3 40.1 106.3 47.7 106.3Z";
const T_PATH = "M62.4 85.7H70.2V106H77.2V85.7H85V80H62.4Z";

export function BrandMark({
  className = "",
  title,
}: {
  className?: string;
  title?: string;
}) {
  return (
    <svg
      viewBox="0 0 120 120"
      className={`super-mark ${className}`}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect width="120" height="120" rx="24" fill="#1769E0" />
      <path d={BAND_PATH} fill="#0C447C" />
      <path d={H_PATH} fill="#FFFFFF" />
      <path d={G_PATH} fill="#FFFFFF" />
      <path d={T_PATH} fill="#FFFFFF" />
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
