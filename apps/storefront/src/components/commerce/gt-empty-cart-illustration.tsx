import { useId } from "react";

export function GTEmptyCartIllustration({ label }: { label: string }) {
  const titleId = useId();
  const prefix = titleId.replaceAll(":", "");

  return (
    <svg
      viewBox="0 0 300 220"
      role="img"
      aria-labelledby={titleId}
      focusable="false"
      preserveAspectRatio="xMidYMid meet"
      className="h-auto w-[248px] max-w-full drop-shadow-[0_24px_30px_rgba(255,118,33,.18)]"
      data-coded-cart-illustration
    >
      <title id={titleId}>{label}</title>
      <defs>
        <linearGradient id={`${prefix}-front`} x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#1b2d42" />
          <stop offset="1" stopColor="#0a1420" />
        </linearGradient>
        <linearGradient id={`${prefix}-side`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#263b53" />
          <stop offset="1" stopColor="#111d2b" />
        </linearGradient>
        <linearGradient id={`${prefix}-orange`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffb276" />
          <stop offset=".55" stopColor="#ff7621" />
          <stop offset="1" stopColor="#d94d0c" />
        </linearGradient>
        <linearGradient id={`${prefix}-metal`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#eef3f8" />
          <stop offset=".5" stopColor="#98a9bb" />
          <stop offset="1" stopColor="#53677e" />
        </linearGradient>
      </defs>
      <ellipse cx="151" cy="194" rx="110" ry="13" fill="#000" opacity=".32" />
      <path d="M53 70 190 44 258 77 120 105Z" fill="#31465e" stroke="#70869c" strokeWidth="3" />
      <path d="M120 105 258 77 258 159 120 188Z" fill="url(#${prefix}-side)" stroke="#536a82" strokeWidth="3" />
      <path d="M53 70 120 105 120 188 53 151Z" fill="url(#${prefix}-front)" stroke="#73879b" strokeWidth="3" />
      <path d="M65 83 108 107 108 169 65 145Z" fill="none" stroke="#ff8b3d" strokeOpacity=".65" strokeWidth="3" />
      <path d="M134 111 245 88M134 131 245 108M134 151 245 128M134 171 245 148" stroke="#91a5ba" strokeOpacity=".22" strokeWidth="3" />
      <path d="M65 94 108 117M65 116 108 139M65 138 108 161" stroke="#91a5ba" strokeOpacity=".2" strokeWidth="3" />
      <g fill="url(#${prefix}-orange)" stroke="#ffc18e" strokeWidth="2">
        <rect x="44" y="61" width="24" height="24" rx="5" />
        <rect x="180" y="35" width="24" height="24" rx="5" />
        <rect x="111" y="94" width="24" height="24" rx="5" />
        <rect x="111" y="176" width="24" height="19" rx="4" />
        <rect x="246" y="67" width="20" height="23" rx="5" />
      </g>
      <g stroke="url(#${prefix}-metal)" strokeWidth="6" fill="none" strokeLinecap="round">
        <path d="M81 85V155M96 94V164M80 106H98M80 142H98" />
        <path d="M139 104V179M153 101V176M139 117H153M139 158H153" />
      </g>
      <path d="M124 125 238 102" stroke={`url(#${prefix}-orange)`} strokeWidth="5" />
      <path d="M125 165 239 142" stroke={`url(#${prefix}-orange)`} strokeWidth="5" opacity=".85" />
      <text x="154" y="145" fill="#fff" fontFamily="Arial, sans-serif" fontSize="25" fontWeight="900" letterSpacing="2" transform="rotate(-11 154 145)">BOXY</text>
      <path d="M208 188h36" stroke={`url(#${prefix}-orange)`} strokeWidth="4" strokeLinecap="round" />
      <circle cx="223" cy="189" r="4" fill="#ff9a56" />
    </svg>
  );
}
