import { ChevronLeft, ChevronRight, Expand, X, ZoomIn } from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent, type TouchEvent } from "react";
import { useLanguage } from "@/hooks/use-language";
import { cn } from "@/lib/utils";

const SWIPE_THRESHOLD_PX = 48;

/**
 * Product gallery tuned for Largest Contentful Paint: the first image is
 * server-rendered visible with high fetch priority. Fades run only after a
 * shopper-initiated change, and swipe uses native touch events (no animation
 * library on the critical product route).
 */
export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const { dir, lang } = useLanguage();
  const ar = lang === "ar";
  const [idx, setIdx] = useState(0);
  const [changed, setChanged] = useState(false);
  const [full, setFull] = useState(false);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const touchStartX = useRef<number | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const total = images.length;

  const go = (next: number) => {
    if (total < 2) return;
    setChanged(true);
    setIdx(((next % total) + total) % total);
  };
  const next = () => go(idx + 1);
  const prev = () => go(idx - 1);

  useEffect(() => {
    if (!full) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = window.requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setFull(false);
      if (event.key === "ArrowRight") (dir === "rtl" ? prev : next)();
      if (event.key === "ArrowLeft") (dir === "rtl" ? next : prev)();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [full, dir, idx, total]); // eslint-disable-line react-hooks/exhaustive-deps

  const onZoomMove = (event: MouseEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    setZoom({
      x: ((event.clientX - rect.left) / rect.width) * 100,
      y: ((event.clientY - rect.top) / rect.height) * 100,
    });
  };

  const onTouchStart = (event: TouchEvent<HTMLDivElement>) => {
    touchStartX.current = event.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    const start = touchStartX.current;
    touchStartX.current = null;
    const end = event.changedTouches[0]?.clientX;
    if (start === null || end === undefined) return;
    const delta = end - start;
    if (Math.abs(delta) < SWIPE_THRESHOLD_PX) return;
    (delta < 0 ? next : prev)();
  };

  const fadeClass = changed ? "animate-in fade-in duration-300" : "";

  return (
    <>
      <div className="space-y-3">
        <div
          className="group relative aspect-square touch-pan-y overflow-hidden rounded-2xl bg-surface"
          onMouseMove={onZoomMove}
          onMouseLeave={() => setZoom(null)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          data-product-gallery
        >
          <img
            key={idx}
            src={images[idx]}
            alt={title}
            width={800}
            height={800}
            loading="eager"
            fetchPriority={idx === 0 ? "high" : "auto"}
            decoding={idx === 0 ? "sync" : "async"}
            draggable={false}
            onError={(event) => {
              event.currentTarget.style.visibility = "hidden";
            }}
            onClick={() => setFull(true)}
            className={cn(
              "absolute inset-0 h-full w-full cursor-zoom-in select-none object-cover transition-transform duration-200 motion-reduce:transition-none",
              fadeClass,
            )}
            style={
              zoom
                ? { transformOrigin: `${zoom.x}% ${zoom.y}%`, transform: "scale(1.8)" }
                : undefined
            }
            data-product-gallery-main
          />
          <button
            type="button"
            onClick={() => setFull(true)}
            aria-label={ar ? "تكبير الصورة" : "Expand image"}
            className="absolute end-3 top-3 inline-flex h-10 w-10 items-center justify-center rounded-full bg-background/90 text-foreground shadow-soft transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <Expand className="h-4 w-4" aria-hidden />
          </button>
          <span
            className="pointer-events-none absolute start-3 top-3 inline-flex items-center gap-1 rounded-full bg-background/85 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-muted-foreground"
            aria-live="polite"
          >
            <ZoomIn className="h-3 w-3" aria-hidden />
            {idx + 1}/{total}
          </span>

          {total > 1 ? (
            <>
              <button
                type="button"
                onClick={prev}
                aria-label={ar ? "الصورة السابقة" : "Previous image"}
                className="absolute start-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow-soft transition-transform hover:scale-105 focus-visible:flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 group-hover:flex"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </button>
              <button
                type="button"
                onClick={next}
                aria-label={ar ? "الصورة التالية" : "Next image"}
                className="absolute end-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-background/90 text-foreground shadow-soft transition-transform hover:scale-105 focus-visible:flex focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 group-hover:flex"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </button>
              <div
                className="pointer-events-none absolute inset-x-0 bottom-3 flex justify-center gap-1.5 md:hidden"
                aria-hidden
              >
                {images.map((_, i) => (
                  <span
                    key={i}
                    className={cn(
                      "h-1.5 rounded-full bg-white/90 shadow transition-all",
                      i === idx ? "w-5" : "w-1.5 opacity-60",
                    )}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>

        {total > 1 ? (
          <div className="no-scrollbar flex gap-2 overflow-x-auto">
            {images.map((src, i) => (
              <button
                key={i}
                type="button"
                onClick={() => go(i)}
                aria-label={ar ? `الصورة ${i + 1}` : `Image ${i + 1}`}
                aria-current={i === idx ? "true" : undefined}
                className={cn(
                  "h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-[border-color,opacity] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                  i === idx ? "border-brand" : "border-hairline opacity-70 hover:opacity-100",
                )}
              >
                <img
                  src={src}
                  alt=""
                  width={64}
                  height={64}
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    event.currentTarget.style.visibility = "hidden";
                  }}
                  className="h-full w-full object-cover"
                />
              </button>
            ))}
          </div>
        ) : null}
      </div>

      {full ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="fixed inset-0 z-[95] flex items-center justify-center bg-foreground/90 p-4 animate-in fade-in duration-200"
          onClick={() => setFull(false)}
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={() => setFull(false)}
            aria-label={ar ? "إغلاق" : "Close image"}
            className="absolute end-4 top-[max(1rem,env(safe-area-inset-top))] inline-flex h-11 w-11 items-center justify-center rounded-full bg-background text-foreground shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
          <img
            key={`full-${idx}`}
            src={images[idx]}
            alt={title}
            decoding="async"
            onError={(event) => {
              event.currentTarget.style.visibility = "hidden";
            }}
            className="max-h-full max-w-full object-contain animate-in zoom-in-95 fade-in duration-200"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      ) : null}
    </>
  );
}
