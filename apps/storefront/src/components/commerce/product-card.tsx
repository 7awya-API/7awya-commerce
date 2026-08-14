"use client";

import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Eye,
  Heart,
  ShoppingBag,
  Star,
  Truck,
  Zap,
  Flame,
  Sparkles,
  TrendingUp,
  ImageOff,
} from "lucide-react";
import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { useCart, useCountry, useWishlist, type Product } from "@/contexts/commerce-context";
import { QuickViewModal } from "@/components/commerce/quick-view-modal";
import { useLanguage } from "@/hooks/use-language";
import { cn } from "@/lib/utils";

const BADGE_META = {
  "best-seller": {
    Icon: Flame,
    en: "Best seller",
    ar: "الأكثر مبيعًا",
    tone: "bg-conversion text-conversion-foreground",
  },
  trending: {
    Icon: TrendingUp,
    en: "Trending",
    ar: "الرائج",
    tone: "bg-brand text-brand-foreground",
  },
  new: { Icon: Sparkles, en: "New", ar: "جديد", tone: "bg-foreground text-background" },
  limited: {
    Icon: Zap,
    en: "Limited",
    ar: "محدود",
    tone: "bg-destructive text-destructive-foreground",
  },
} as const;

export function ProductCard({
  product,
  priority,
  gallery,
}: {
  product: Product;
  priority?: boolean;
  gallery?: string[];
}) {
  const { lang } = useLanguage();
  const { add, setOpen } = useCart();
  const { format } = useCountry();
  const wish = useWishlist();
  const reduceMotion = useReducedMotion();
  const [quickOpen, setQuickOpen] = useState(false);
  const [imageIndex, setImageIndex] = useState(0);
  const [infoIndex, setInfoIndex] = useState(0);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const consumedSwipe = useRef(false);

  const images = useMemo(() => {
    const unique = new Set<string>();
    for (const url of gallery ?? []) {
      const normalized = url?.trim();
      if (normalized) unique.add(normalized);
    }
    if (product.image?.trim()) unique.add(product.image.trim());
    return Array.from(unique);
  }, [gallery, product.image]);

  useEffect(() => {
    setImageIndex(0);
  }, [product.id, images.length]);

  const discount =
    product.compareAt && product.compareAt > product.price
      ? Math.min(99, Math.round(((product.compareAt - product.price) / product.compareAt) * 100))
      : 0;

  const infoMessages = useMemo(() => {
    const messages: string[] = [];
    if (product.brand) {
      messages.push(lang === "ar" ? `العلامة: ${product.brand}` : `Brand: ${product.brand}`);
    }
    if (discount > 0) {
      messages.push(lang === "ar" ? `وفر ${discount}%` : `Save ${discount}%`);
    }
    if (product.freeShipping) {
      messages.push(lang === "ar" ? "شحن مجاني" : "Free shipping");
    }
    if (product.fastDelivery) {
      messages.push(lang === "ar" ? "توصيل سريع" : "Fast delivery");
    }
    return messages;
  }, [discount, lang, product.brand, product.fastDelivery, product.freeShipping]);

  useEffect(() => {
    setInfoIndex(0);
    if (reduceMotion || infoMessages.length <= 1) return;
    const timer = window.setInterval(() => {
      setInfoIndex((current) => (current + 1) % infoMessages.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, [infoMessages, reduceMotion]);

  const moveImage = (direction: "previous" | "next") => {
    if (images.length <= 1) return;
    setImageIndex((current) => {
      if (direction === "next") return (current + 1) % images.length;
      return (current - 1 + images.length) % images.length;
    });
  };

  const onGalleryPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
    consumedSwipe.current = false;
  };

  const onGalleryPointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (!start || images.length <= 1) return;

    const deltaX = event.clientX - start.x;
    const deltaY = event.clientY - start.y;
    if (Math.abs(deltaX) < 42 || Math.abs(deltaX) <= Math.abs(deltaY)) return;

    consumedSwipe.current = true;
    moveImage(deltaX < 0 ? "next" : "previous");
  };

  const onProductLinkClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!consumedSwipe.current) return;
    event.preventDefault();
    event.stopPropagation();
    consumedSwipe.current = false;
  };

  const onAdd = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    const rect = addButtonRef.current?.getBoundingClientRect() ?? null;
    add(product, 1, undefined, rect ?? undefined);
    setOpen(true);
  };

  const onWish = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    wish.toggle(product);
  };

  const onQuick = (event: MouseEvent) => {
    event.preventDefault();
    event.stopPropagation();
    setQuickOpen(true);
  };

  const isWished = wish.has(product.id);
  const Badge = product.badge ? BADGE_META[product.badge] : null;
  const currentImage = images[imageIndex] ?? "";

  return (
    <>
      <motion.article
        whileHover={reduceMotion ? undefined : { y: -4 }}
        transition={{ type: "spring", stiffness: 320, damping: 24 }}
        className="group relative h-full overflow-hidden rounded-2xl border border-hairline bg-card shadow-soft transition-[box-shadow,border-color] hover:border-gold/35 hover:shadow-elevated"
      >
        <div
          className="relative aspect-square overflow-hidden bg-surface [touch-action:pan-y]"
          onPointerDown={onGalleryPointerDown}
          onPointerUp={onGalleryPointerUp}
          onPointerCancel={() => {
            pointerStart.current = null;
          }}
        >
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            onClick={onProductLinkClick}
            className="absolute inset-0 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gold"
            aria-label={product.title}
          >
            {currentImage ? (
              <AnimatePresence initial={false} mode="wait">
                <motion.img
                  key={currentImage}
                  src={currentImage}
                  alt={product.imageAlt || product.title}
                  loading={priority && imageIndex === 0 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  className="absolute inset-0 h-full w-full select-none object-contain p-2"
                  initial={reduceMotion ? false : { opacity: 0.3, scale: 0.985 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={reduceMotion ? undefined : { opacity: 0.25, scale: 1.01 }}
                  transition={{ duration: 0.18 }}
                />
              </AnimatePresence>
            ) : (
              <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted-foreground">
                <ImageOff className="h-7 w-7" aria-hidden />
                <span className="text-xs font-medium">
                  {lang === "ar" ? "لا توجد صورة" : "No product image"}
                </span>
              </span>
            )}
          </Link>

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
            <div className="flex flex-col gap-1.5">
              {discount > 0 && (
                <span className="inline-flex items-center self-start rounded-full bg-conversion px-2.5 py-1 text-[11px] font-extrabold text-conversion-foreground shadow-sm">
                  -{discount}%
                </span>
              )}
              {Badge && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 self-start rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm",
                    Badge.tone,
                  )}
                >
                  <Badge.Icon className="h-3 w-3" />
                  {lang === "ar" ? Badge.ar : Badge.en}
                </span>
              )}
            </div>
          </div>

          <motion.button
            type="button"
            onClick={onWish}
            whileTap={reduceMotion ? undefined : { scale: 0.88 }}
            aria-label={
              isWished
                ? lang === "ar"
                  ? "إزالة من المفضلة"
                  : "Remove from wishlist"
                : lang === "ar"
                  ? "إضافة إلى المفضلة"
                  : "Add to wishlist"
            }
            className={cn(
              "absolute end-3 top-3 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full bg-background/95 shadow-soft backdrop-blur transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold",
              isWished ? "text-destructive" : "text-foreground/70 hover:text-destructive",
            )}
          >
            <Heart className="h-4 w-4" fill={isWished ? "currentColor" : "none"} />
          </motion.button>

          {images.length > 1 && (
            <div
              className="pointer-events-none absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5"
              aria-label={`${imageIndex + 1} / ${images.length}`}
            >
              {images.map((url, index) => (
                <span
                  key={url}
                  className={cn(
                    "h-1.5 rounded-full shadow-sm transition-[width,background-color]",
                    index === imageIndex ? "w-5 bg-gold" : "w-1.5 bg-foreground/30",
                  )}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex min-h-[240px] flex-col p-3 sm:p-4">
          {product.brand && (
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              {product.brand}
            </p>
          )}

          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            className="mt-1 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            <h3 className="line-clamp-2 min-h-[2.6rem] text-sm font-semibold leading-snug">
              {product.title}
            </h3>
          </Link>

          {(product.rating ?? 0) > 0 && (
            <div className="mt-2 flex items-center gap-1 text-[11px] text-muted-foreground">
              <Star className="h-3 w-3 fill-gold text-gold" aria-hidden />
              <span className="font-semibold text-foreground">{product.rating?.toFixed(1)}</span>
              {product.reviews ? <span>({product.reviews.toLocaleString()})</span> : null}
            </div>
          )}

          {infoMessages.length > 0 && (
            <div
              className="relative mt-2 min-h-8 overflow-hidden rounded-xl border border-gold/15 bg-brand-soft/60 px-3 py-1.5 text-xs font-semibold text-brand"
              aria-label={infoMessages.join(" · ")}
            >
              <AnimatePresence initial={false} mode="wait">
                <motion.span
                  key={`${product.id}-${infoIndex}-${infoMessages[infoIndex]}`}
                  aria-hidden="true"
                  className="block truncate"
                  initial={reduceMotion ? false : { opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
                  transition={{ duration: 0.18 }}
                >
                  {infoMessages[infoIndex]}
                </motion.span>
              </AnimatePresence>
            </div>
          )}

          <div className="mt-auto pt-3">
            <div className="flex min-h-8 items-baseline gap-2">
              <span className="font-display text-base font-extrabold">{format(product.price)}</span>
              {product.compareAt && product.compareAt > product.price && (
                <span className="text-[11px] text-muted-foreground line-through">
                  {format(product.compareAt)}
                </span>
              )}
            </div>

            <div className="mt-3 grid grid-cols-[44px_1fr_1fr] gap-2">
              <button
                type="button"
                onClick={onQuick}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-background text-foreground transition-colors hover:border-gold/45 hover:text-gold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
                aria-label={lang === "ar" ? "معاينة سريعة" : "Quick view"}
              >
                <Eye className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onWish}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full border border-hairline bg-background px-3 text-xs font-semibold text-foreground transition-colors hover:border-gold/45 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <Heart className="h-3.5 w-3.5" fill={isWished ? "currentColor" : "none"} />
                {lang === "ar" ? "مفضلة" : "Save"}
              </button>
              <button
                ref={addButtonRef}
                type="button"
                onClick={onAdd}
                className="inline-flex h-11 items-center justify-center gap-1.5 rounded-full bg-foreground px-3 text-xs font-semibold text-background transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                {lang === "ar" ? "أضف" : "Add"}
              </button>
            </div>
          </div>
        </div>
      </motion.article>

      <AnimatePresence>
        {quickOpen && <QuickViewModal product={product} onClose={() => setQuickOpen(false)} />}
      </AnimatePresence>
    </>
  );
}
