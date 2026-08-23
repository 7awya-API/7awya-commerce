export function GTEmptyCartIllustration() {
  return (
    <svg
      viewBox="0 0 280 220"
      role="img"
      aria-label="GARHY TECH empty shopping cart"
      className="h-auto w-[230px] max-w-full drop-shadow-[0_24px_30px_rgba(23,105,224,.16)]"
      data-coded-cart-illustration
    >
      <defs>
        <linearGradient id="gtCartBody" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#67d5ff" />
          <stop offset="0.5" stopColor="#1769e0" />
          <stop offset="1" stopColor="#0b3479" />
        </linearGradient>
        <linearGradient id="gtCartMetal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.45" stopColor="#c9d7e8" />
          <stop offset="1" stopColor="#75869b" />
        </linearGradient>
        <filter id="gtGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <ellipse cx="140" cy="192" rx="92" ry="15" fill="currentColor" opacity="0.08" />
      <path d="M58 54h151l-13 83H79z" fill="url(#gtCartBody)" />
      <path d="M69 65h127M72 84h121M75 103h115" stroke="#dff6ff" strokeWidth="4" opacity="0.62" />
      <path d="M91 54v82M124 54v82M157 54v82" stroke="#dff6ff" strokeWidth="3" opacity="0.48" />
      <path
        d="M210 54l22-35h26"
        fill="none"
        stroke="url(#gtCartMetal)"
        strokeWidth="14"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M80 139h119" stroke="url(#gtCartMetal)" strokeWidth="10" strokeLinecap="round" />
      <circle cx="98" cy="164" r="17" fill="#172235" />
      <circle cx="181" cy="164" r="17" fill="#172235" />
      <circle cx="98" cy="164" r="8" fill="url(#gtCartMetal)" />
      <circle cx="181" cy="164" r="8" fill="url(#gtCartMetal)" />
      <path
        d="M41 55h13M47.5 48.5v13M224 109h16M232 101v16"
        stroke="#67d5ff"
        strokeWidth="5"
        strokeLinecap="round"
        filter="url(#gtGlow)"
      />
      <circle cx="40" cy="124" r="5" fill="#1769e0" opacity="0.65" />
      <circle cx="238" cy="74" r="4" fill="#67d5ff" opacity="0.75" />
    </svg>
  );
}
