import { X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

const SESSION_KEY = "garhy:brand-intro:v1";
const EXIT_DURATION_MS = 360;
const VIDEO_PARTS = Array.from(
  { length: 12 },
  (_, index) => `/assets/intro/garhy-intro.${String(index).padStart(2, "0")}.b64`,
);

function videoBlobFromBase64(parts: string[]) {
  const encoded = parts.join("").replace(/\s+/g, "");
  const binary = atob(encoded);
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return new Blob([bytes], { type: "video/mp4" });
}

export function BrandIntro() {
  const [visible, setVisible] = useState(false);
  const [closing, setClosing] = useState(false);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const closingRef = useRef(false);
  const exitTimerRef = useRef<number | null>(null);

  const dismiss = useCallback(() => {
    if (closingRef.current) return;

    closingRef.current = true;
    setClosing(true);
    exitTimerRef.current = window.setTimeout(() => setVisible(false), EXIT_DURATION_MS);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    try {
      if (window.sessionStorage.getItem(SESSION_KEY)) return undefined;
      window.sessionStorage.setItem(SESSION_KEY, "shown");
    } catch {
      // Storage can be unavailable in restrictive browser modes. The intro still runs safely.
    }

    setVisible(true);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const controller = new AbortController();
    let objectUrl: string | null = null;
    let fallbackTimer: number | null = null;
    let hardStopTimer: number | null = null;

    if (reducedMotion) {
      fallbackTimer = window.setTimeout(dismiss, 900);
    } else {
      hardStopTimer = window.setTimeout(dismiss, 6500);

      Promise.all(
        VIDEO_PARTS.map(async (path) => {
          const response = await fetch(path, {
            cache: "force-cache",
            signal: controller.signal,
          });

          if (!response.ok) {
            throw new Error(`Unable to load GARHY intro media: ${response.status}`);
          }

          return response.text();
        }),
      )
        .then((parts) => {
          if (controller.signal.aborted) return;
          objectUrl = URL.createObjectURL(videoBlobFromBase64(parts));
          setVideoUrl(objectUrl);
        })
        .catch((error: unknown) => {
          if (controller.signal.aborted) return;
          console.warn("GARHY brand intro video fallback activated.", error);
          fallbackTimer = window.setTimeout(dismiss, 1200);
        });
    }

    return () => {
      controller.abort();
      if (fallbackTimer !== null) window.clearTimeout(fallbackTimer);
      if (hardStopTimer !== null) window.clearTimeout(hardStopTimer);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [dismiss]);

  useEffect(() => {
    if (!visible) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [visible]);

  if (!visible) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] overflow-hidden bg-[#02050b] text-white transition-[opacity,transform] duration-300 ease-out ${
        closing ? "scale-[1.01] opacity-0" : "scale-100 opacity-100"
      }`}
      role="dialog"
      aria-modal="true"
      aria-label="GARHY TECH introduction"
      data-testid="brand-intro"
    >
      <div
        className="absolute inset-0 scale-[1.03] bg-cover bg-center"
        style={{ backgroundImage: 'url("/assets/intro/garhy-intro-poster.webp")' }}
        aria-hidden="true"
      />

      {videoUrl ? (
        <video
          className="absolute inset-0 h-full w-full object-cover"
          src={videoUrl}
          poster="/assets/intro/garhy-intro-poster.webp"
          autoPlay
          muted
          playsInline
          preload="auto"
          disablePictureInPicture
          onCanPlay={(event) => {
            void event.currentTarget.play().catch(() => undefined);
          }}
          onEnded={dismiss}
          onError={dismiss}
          aria-hidden="true"
        />
      ) : null}

      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(32,157,255,0.05),rgba(0,0,0,0.24)_58%,rgba(0,0,0,0.72)_100%)]"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/70"
        aria-hidden="true"
      />

      <button
        type="button"
        onClick={dismiss}
        className="absolute end-4 top-4 z-10 inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-black/30 px-4 text-xs font-bold tracking-wide text-white/90 backdrop-blur-md transition hover:bg-black/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300/70 sm:end-6 sm:top-6"
        aria-label="Skip GARHY TECH introduction"
      >
        <span>تخطي / Skip</span>
        <X className="h-4 w-4" aria-hidden="true" />
      </button>

      <div className="pointer-events-none absolute inset-x-0 bottom-10 flex flex-col items-center px-6 text-center sm:bottom-12">
        <img
          src="/assets/garhy-tech-logo.webp"
          alt=""
          width={128}
          height={128}
          className="h-20 w-20 rounded-full object-cover shadow-[0_0_42px_rgba(41,169,255,0.28)] sm:h-24 sm:w-24"
          decoding="async"
        />
        <p className="mt-4 text-[11px] font-extrabold uppercase tracking-[0.32em] text-white/80 sm:text-xs">
          GARHY TECH
        </p>
        <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/50">
          GT Marketplace
        </p>
      </div>
    </div>
  );
}
