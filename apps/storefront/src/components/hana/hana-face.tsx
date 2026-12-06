import { useId } from "react";

/**
 * HANA visual identity — the royal-tiara face. The geometry and motion are the
 * approved HANA Mini design and must not be altered; products may only change
 * the backdrop/accent around it. Pure SVG + CSS (≈3 KB), no libraries.
 */
export type HanaFaceState = "idle" | "think" | "look";

/** Global stylesheet for every HanaFace; injected once by the root shell. */
export const HANA_FACE_CSS = `
.hana-face{display:block;aspect-ratio:1;overflow:visible}
.hana-face .float{animation:hana-f 3.6s ease-in-out infinite;transform-origin:32px 56px}
.hana-face .shadow{animation:hana-s 3.6s ease-in-out infinite;transform-origin:32px 60.5px}
.hana-face .eyes,.hana-face .eye-r,.hana-face .open,.hana-face .dots circle{transform-box:fill-box;transform-origin:center}
.hana-face .eyes{animation:hana-b 5.4s infinite}
.hana-face .ear{animation:hana-e 3.6s ease-in-out infinite}
.hana-face .open,.hana-face .dots{opacity:0;transition:opacity .2s}
.hana-face .smile{transition:opacity .2s}
.hana-face .dots circle{animation:hana-d 1.1s ease-in-out infinite}
.hana-face .dots circle:nth-child(2){animation-delay:.16s}.hana-face .dots circle:nth-child(3){animation-delay:.32s}
.hana-face .spark{transform-box:fill-box;transform-origin:center;opacity:0;animation:hana-spark 4.2s ease-in-out infinite}
.hana-face[data-state="think"] .smile,.hana-face[data-state="look"] .smile{opacity:0}
.hana-face[data-state="think"] .dots{opacity:1}
.hana-face[data-state="think"] .ear{animation-duration:1.1s}
.hana-face[data-state="look"] .open{opacity:1;animation:hana-l 4s ease-in-out infinite}
.hana-face.joy .float{animation:hana-j .6s cubic-bezier(.3,1.6,.5,1),hana-f 3.6s ease-in-out .6s infinite}
.hana-face.wink .eye-r{animation:hana-w .5s ease-in-out}
@keyframes hana-spark{0%,70%,100%{opacity:0;transform:scale(.3) rotate(0)}80%{opacity:1;transform:scale(1) rotate(45deg)}90%{opacity:0;transform:scale(.5) rotate(90deg)}}
@keyframes hana-f{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(-2px) rotate(2deg)}}
@keyframes hana-s{50%{transform:scaleX(.86);opacity:.14}}
@keyframes hana-b{0%,94%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
@keyframes hana-e{50%{opacity:.45}}
@keyframes hana-d{50%{opacity:.3;transform:translateY(-1px)}}
@keyframes hana-l{0%,20%,90%,100%{transform:translateX(0)}30%,50%{transform:translateX(-2.4px)}60%,80%{transform:translateX(2.4px)}}
@keyframes hana-j{35%{transform:translateY(-7px) scale(1.06,.95)}70%{transform:translateY(0) scale(.97,1.04)}}
@keyframes hana-w{35%,65%{transform:scaleY(.1)}}
@media (prefers-reduced-motion:reduce){.hana-face .float,.hana-face .shadow,.hana-face .ear,.hana-face .spark,.hana-face[data-state="look"] .open,.hana-face.joy .float{animation:none}}
`;

export function HanaFace({
  size = 64,
  state = "idle",
  joy = false,
  wink = false,
  title,
  className = "",
}: {
  size?: number;
  state?: HanaFaceState;
  joy?: boolean;
  wink?: boolean;
  /** Accessible name. Omit for decorative use next to a visible name. */
  title?: string;
  className?: string;
}) {
  // Gradient ids must be unique per instance and safe inside url(#...).
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const id = (name: string) => `${name}-${uid}`;
  const url = (name: string) => `url(#${id(name)})`;
  const classes = ["hana-face", joy ? "joy" : "", wink ? "wink" : "", className]
    .filter(Boolean)
    .join(" ");

  return (
    <svg
      className={classes}
      viewBox="0 0 64 64"
      width={size}
      height={size}
      data-state={state}
      data-hana-face
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <defs>
        <radialGradient id={id("hS")} cx="36%" cy="26%" r="78%">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".7" stopColor="#eef1f8" />
          <stop offset="1" stopColor="#d3d9e6" />
        </radialGradient>
        <linearGradient id={id("hT")} gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="44" y2="0">
          <stop offset="0" stopColor="#9cc8ff" />
          <stop offset=".5" stopColor="#f1b6ff" />
          <stop offset="1" stopColor="#9cc8ff" />
        </linearGradient>
        <linearGradient id={id("hG")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#f19ad8" />
        </linearGradient>
        <linearGradient id={id("hV")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d2540" />
          <stop offset="1" stopColor="#070a16" />
        </linearGradient>
        <linearGradient id={id("hE")} gradientUnits="userSpaceOnUse" x1="0" y1="18" x2="0" y2="48">
          <stop offset="0" stopColor="#5aa2ff" stopOpacity="0" />
          <stop offset=".5" stopColor="#5aa2ff" />
          <stop offset="1" stopColor="#5aa2ff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <ellipse className="shadow" cx="32" cy="60.5" rx="13" ry="1.8" fill="#000" opacity=".2" />
      <g className="float">
        <circle cx="32" cy="33" r="23" fill={url("hS")} />
        <g transform="translate(0 1.6)">
          <path
            d="M20.3 12.74C21.4 10.5 22 9 22.5 7.8C23 9 24 10.2 24.75 10.9C25.6 9.4 26.4 7.8 27 6.2C27.6 7.8 28.6 9.3 29.5 9.85C30.4 7.6 31.4 4.6 32 2.6C32.6 4.6 33.6 7.6 34.5 9.85C35.4 9.3 36.4 7.8 37 6.2C37.6 7.8 38.4 9.4 39.25 10.9C40 10.2 41 9 41.5 7.8C42 9 42.6 10.5 43.7 12.74A23.4 23.4 0 0 0 20.3 12.74Z"
            fill={url("hT")}
            fillOpacity=".22"
            stroke={url("hT")}
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
          <path
            d="M20.3 12.74A23.4 23.4 0 0 1 43.7 12.74"
            fill="none"
            stroke={url("hT")}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <g fill="#ffe3f1">
            <circle cx="22.5" cy="7.3" r=".8" />
            <circle cx="27" cy="5.7" r=".9" />
            <circle cx="37" cy="5.7" r=".9" />
            <circle cx="41.5" cy="7.3" r=".8" />
          </g>
          <g fill="#fff" opacity=".9">
            <circle cx="26.2" cy="11.1" r=".45" />
            <circle cx="29" cy="10.45" r=".45" />
            <circle cx="32" cy="10.2" r=".45" />
            <circle cx="35" cy="10.45" r=".45" />
            <circle cx="37.8" cy="11.1" r=".45" />
          </g>
          <path
            className="ear"
            d="M32 -.6L34 2.1L32 5.1L30 2.1Z"
            fill="#f3b8ff"
            opacity=".35"
            transform="translate(32 2.2) scale(1.5) translate(-32 -2.2)"
          />
          <path d="M32 -.6L34 2.1L32 5.1L30 2.1Z" fill={url("hG")} />
          <path d="M32 -.1L33 2.1L32 1.4L31 2.1Z" fill="#fff" opacity=".85" />
          <path
            className="spark"
            d="M38.6 1.2L39 2.4L40.2 2.8L39 3.2L38.6 4.4L38.2 3.2L37 2.8L38.2 2.4Z"
            fill="#fff"
          />
        </g>
        <rect x="13" y="22.5" width="38" height="21" rx="10.5" fill={url("hV")} />
        <path
          d="M19 25.6q13-2.6 26 0"
          fill="none"
          stroke="#fff"
          strokeWidth=".8"
          strokeLinecap="round"
          opacity=".22"
        />
        <ellipse cx="16.6" cy="46.6" rx="2.5" ry="1.35" fill="#ff9cc4" opacity=".38" />
        <ellipse cx="47.4" cy="46.6" rx="2.5" ry="1.35" fill="#ff9cc4" opacity=".38" />
        <g className="eyes" strokeLinecap="round" fill="none">
          <g className="smile">
            <path
              d="M21 35.8q4.2-5.6 8.4 0M34.6 35.8q4.2-5.6 8.4 0"
              stroke="#5aa2ff"
              strokeWidth="6"
              opacity=".1"
            />
            <path className="eye-l" d="M21 35.8q4.2-5.6 8.4 0" stroke="#bfe4ff" strokeWidth="2.8" />
            <path
              className="eye-r"
              d="M34.6 35.8q4.2-5.6 8.4 0"
              stroke="#bfe4ff"
              strokeWidth="2.8"
            />
          </g>
          <g className="open" fill="#bfe4ff" stroke="none">
            <rect x="23" y="29.5" width="4.4" height="7.6" rx="2.2" />
            <rect x="36.6" y="29.5" width="4.4" height="7.6" rx="2.2" />
          </g>
          <g className="dots" fill="#bfe4ff" stroke="none">
            <circle cx="26" cy="33.5" r="1.9" />
            <circle cx="32" cy="33.5" r="1.9" />
            <circle cx="38" cy="33.5" r="1.9" />
          </g>
        </g>
        <g className="ear" fill="none" stroke={url("hE")} strokeLinecap="round">
          <path d="M11.12 47.64A25.5 25.5 0 0 1 11.12 18.36" strokeWidth="2" />
          <path d="M52.88 18.36A25.5 25.5 0 0 1 52.88 47.64" strokeWidth="2" />
        </g>
        <g className="ear" fill="#9fd0ff">
          <circle cx="6.5" cy="33" r="1.15" />
          <circle cx="57.5" cy="33" r="1.15" />
        </g>
      </g>
    </svg>
  );
}

/**
 * The HANA Market backdrop: HΛW¥Λ STORE blue disc that frames the face.
 * Other products swap only these colours, never the face itself.
 */
export function HanaBadge({
  size = 48,
  state = "idle",
  joy = false,
  wink = false,
  className = "",
}: {
  size?: number;
  state?: HanaFaceState;
  joy?: boolean;
  wink?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      data-hana-badge
      className={`grid shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_50%_32%,#2a6fe6_0%,#123f9c_58%,#0a245e_100%)] ${className}`}
      style={{ width: size, height: size }}
    >
      <HanaFace size={Math.round(size * 0.84)} state={state} joy={joy} wink={wink} />
    </span>
  );
}
