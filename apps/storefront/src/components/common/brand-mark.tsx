import { STORE_NAME, STORE_PUBLISHER } from "@/lib/brand";

/** Lightweight inline Hawiya monogram and typographic wordmark. */
export function BrandMark({ className = "", title }: { className?: string; title?: string }) {
 return <svg viewBox="0 0 120 120" className={className} role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true} focusable="false">
 <defs><linearGradient id="hawiya-gradient" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#102a56"/><stop offset="1" stopColor="#1769e0"/></linearGradient></defs>
 <rect width="120" height="120" rx="26" fill="url(#hawiya-gradient)"/><path d="M25 26h15v28h40V26h15v68H80V69H40v25H25z" fill="#fff"/><path d="M18 101h84" stroke="#d7b66a" strokeWidth="4" strokeLinecap="round"/>
 </svg>;
}

export function BrandWordmark({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 340 48"
      className={className}
      aria-hidden="true"
      focusable="false"
      fill="currentColor"
    >
      <text x="0" y="22" fontFamily="system-ui, sans-serif" fontSize="23" fontWeight="850" letterSpacing="-0.5">
        {STORE_NAME}
      </text>
      <text x="0" y="42" fontFamily="system-ui, sans-serif" fontSize="13" fontWeight="800" letterSpacing="1.1">
        × {STORE_PUBLISHER}
      </text>
    </svg>
  );
}

