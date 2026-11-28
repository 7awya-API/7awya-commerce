import { useEffect, useMemo, useRef, useState, type TouchEvent } from "react";
import { ChevronLeft, ChevronRight, ImageOff } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const { dir, lang } = useLanguage();
  const arabic = lang === "ar";
  const sources = useMemo(
    () => [...new Set(images.map((image) => image?.trim()).filter((image): image is string => Boolean(image)))]
      .slice(0, 12),
    [images],
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [imageFailed, setImageFailed] = useState(false);
  const touchStart = useRef<number | null>(null);
  const currentIndex = sources[activeIndex] ? activeIndex : 0;
  const currentImage = sources[currentIndex];

  useEffect(() => {
    setActiveIndex(0);
    setImageFailed(false);
  }, [sources]);

  const selectImage = (index: number) => {
    if (index < 0 || index >= sources.length) return;
    setActiveIndex(index);
    setImageFailed(false);
  };

  const moveImage = (direction: -1 | 1) => {
    if (sources.length < 2) return;
    selectImage((currentIndex + direction + sources.length) % sources.length);
  };

  const handleTouchEnd = (event: TouchEvent<HTMLDivElement>) => {
    if (touchStart.current === null) return;
    const currentX = event.changedTouches[0]?.clientX;
    const startX = touchStart.current;
    touchStart.current = null;
    if (currentX === undefined) return;
    const delta = currentX - startX;
    if (Math.abs(delta) < 36) return;
    moveImage(delta < 0 ? 1 : -1);
  };

  return (
    <div className="space-y-3" data-product-gallery data-image-count={sources.length}>
      <div
        className="relative grid aspect-square w-full place-items-center overflow-hidden rounded-2xl border border-hairline bg-surface sm:rounded-3xl"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={handleTouchEnd}
        aria-label={title}
      >
        {currentImage && !imageFailed ? (
          <img
            key={currentImage}
            src={currentImage}
            alt={title}
            loading="eager"
            fetchPriority="high"
            decoding="async"
            draggable={false}
            className="h-full w-full select-none object-contain p-4 sm:p-8"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <div className="flex flex-col items-center gap-3 px-6 text-center text-muted-foreground/70">
            <ImageOff className="h-12 w-12" strokeWidth={1.3} aria-hidden />
            <span className="text-xs font-semibold">
              {arabic ? "صورة المنتج غير متاحة حاليًا" : "Product image is not currently available"}
            </span>
          </div>
        )}

        {sources.length > 1 ? (
          <>
            <button
              type="button"
              onClick={() => moveImage(-1)}
              aria-label={arabic ? "الصورة السابقة" : "Previous image"}
              className="absolute start-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-hairline bg-background/90 text-foreground shadow-lg transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {dir === "rtl" ? <ChevronRight className="h-5 w-5" /> : <ChevronLeft className="h-5 w-5" />}
            </button>
            <button
              type="button"
              onClick={() => moveImage(1)}
              aria-label={arabic ? "الصورة التالية" : "Next image"}
              className="absolute end-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-hairline bg-background/90 text-foreground shadow-lg transition hover:border-brand hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
            >
              {dir === "rtl" ? <ChevronLeft className="h-5 w-5" /> : <ChevronRight className="h-5 w-5" />}
            </button>
            <span className="absolute bottom-3 end-3 rounded-full border border-white/10 bg-background/90 px-2.5 py-1 text-[10px] font-bold tabular-nums text-foreground">
              {currentIndex + 1} / {sources.length}
            </span>
          </>
        ) : null}
      </div>

      {sources.length > 1 ? (
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label={arabic ? "صور المنتج" : "Product thumbnails"}>
          {sources.map((source, index) => (
            <button
              key={source}
              type="button"
              onClick={() => selectImage(index)}
              aria-label={arabic ? `عرض الصورة ${index + 1}` : `Show image ${index + 1}`}
              aria-pressed={currentIndex === index}
              className={`grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-xl border bg-card p-1 transition sm:h-20 sm:w-20 ${currentIndex === index ? "border-brand ring-2 ring-brand/20" : "border-hairline hover:border-brand/50"}`}
            >
              <img
                src={source}
                alt=""
                loading="lazy"
                decoding="async"
                className="h-full w-full object-contain"
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
