"use client";

import { Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Flame,
  Heart,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingUp,
  Truck,
  Zap,
} from "lucide-react";
import { useMemo, useRef, useState } from "react";

import { QuickViewModal } from "@/components/commerce/quick-view-modal";
import { useCart, useCountry, useWishlist, type Product } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { getMarketUi } from "@/lib/commerce/market-ui";
import { cn } from "@/lib/utils";

const BADGE_META = {
  "best-seller": { Icon: Flame, tone: "bg-conversion text-conversion-foreground" },
  trending: { Icon: TrendingUp, tone: "bg-brand text-brand-foreground" },
  new: { Icon: Sparkles, tone: "bg-foreground text-background" },
  limited: { Icon: Zap, tone: "bg-destructive text-destructive-foreground" },
} as const;

function uniqueImages(primary: string, gallery: string[] | undefined): string[] {
  const seen = new Set<string>();
  return [primary, ...(gallery ?? [])]
    .filter((value) => {
      const normalized = value?.trim();
      if (!normalized || seen.has(normalized)) return false;
      seen.add(normalized);
      return true;
    })
    .slice(0, 6);
}

export function ProductCard({
  product,
  priority,
  gallery,
}: {
  product: Product;
  priority?: boolean;
  gallery?: string[];
}) {
  const { locale } = useLanguage();
  const ui = getMarketUi(locale);
  const arabic = locale.startsWith("ar");
  const { add, setOpen } = useCart();
  const { format } = useCountry();
  const wish = useWishlist();
  const [quickOpen, setQuickOpen] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const btnRef = useRef<HTMLButtonElement>(null);
  const images = useMemo(() => uniqueImages(product.image, gallery), [gallery, product.image]);
  const image = images[activeImage] ?? product.image;
  const hasImage = Boolean(image?.trim());
  const hasGallery = images.length > 1;

  const discount =
    product.compareAt && product.compareAt > product.price
      ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
      : 0;

  const tickerItems = [
    discount > 0 ? (arabic ? `خصم ${discount}% متاح الآن` : `${discount}% off now`) : null,
    product.freeShipping ? ui.product.freeShipping : null,
    product.fastDelivery ? ui.product.fastDelivery : null,
  ].filter((item): item is string => Boolean(item));

  const onAdd = () => {
    const rect = btnRef.current?.getBoundingClientRect() ?? null;
    add(product, 1, undefined, rect ?? undefined);
    setOpen(true);
  };

  const changeImage = (delta: number) => {
    if (!hasGallery) return;
    setActiveImage((current) => (current + delta + images.length) % images.length);
  };

  const isWished = wish.has(product.id);
  const Badge = product.badge ? BADGE_META[product.badge] : null;
  const badgeLabel = product.badge
    ? {
        "best-seller": ui.product.bestSeller,
        trending: ui.product.trending,
        new: ui.product.new,
        limited: ui.product.limited,
      }[product.badge]
    : "";

  return (
    <>
      <article className="group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-hairline bg-card shadow-[0_12px_36px_-30px_rgba(22,84,210,.42)] transition-all duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_24px_55px_-30px_rgba(22,84,210,.38)] focus-within:border-brand/30 focus-within:shadow-elevated">
        <div className="relative aspect-square overflow-hidden border-b border-hairline bg-[linear-gradient(145deg,rgba(248,251,255,.98),rgba(238,245,255,.9))] dark:bg-surface">
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            aria-label={product.title}
            className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50"
          >
            {hasImage ? (
              <img
                src={image}
                alt={product.imageAlt || product.title}
                loading={priority ? "eager" : "lazy"}
                decoding="async"
                className="absolute inset-0 h-full w-full object-contain p-3 transition-transform duration-500 ease-out motion-reduce:transition-none group-hover:scale-[1.035]"
              />
            ) : (
              <div className="absolute inset-0 bg-card" aria-hidden />
            )}
          </Link>

          <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
            <div className="flex flex-col gap-1.5">
              {discount > 0 && (
                <span className="inline-flex items-center rounded-full bg-conversion px-2.5 py-1 text-[11px] font-extrabold text-conversion-foreground shadow-sm">
                  -{discount}%
                </span>
              )}
              {Badge && (
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider shadow-sm",
                    Badge.tone,
                  )}
                >
                  <Badge.Icon className="h-3 w-3" aria-hidden />
                  {badgeLabel}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => wish.toggle(product)}
            aria-label={ui.product.wishlist}
            aria-pressed={isWished}
            className={cn(
              "absolute end-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-hairline bg-background/95 shadow-sm backdrop-blur transition-[color,transform] active:scale-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50",
              isWished ? "text-conversion" : "text-foreground/65 hover:text-conversion",
            )}
          >
            <Heart className="h-4 w-4" fill={isWished ? "currentColor" : "none"} aria-hidden />
          </button>

          {hasGallery && (
            <>
              <button
                type="button"
                onClick={() => changeImage(-1)}
                aria-label={arabic ? "الصورة السابقة" : "Previous image"}
                className="absolute start-2 top-1/2 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-hairline bg-background/90 text-foreground/70 opacity-100 shadow-sm backdrop-blur transition hover:text-brand sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              >
                <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => changeImage(1)}
                aria-label={arabic ? "الصورة التالية" : "Next image"}
                className="absolute end-2 top-1/2 z-10 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full border border-hairline bg-background/90 text-foreground/70 opacity-100 shadow-sm backdrop-blur transition hover:text-brand sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100"
              >
                <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </button>
              <div
                className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1"
                aria-hidden
              >
                {images.slice(0, 6).map((source, index) => (
                  <span
                    key={`${source}-${index}`}
                    className={cn(
                      "h-1.5 rounded-full transition-all",
                      index === activeImage ? "w-4 bg-brand" : "w-1.5 bg-foreground/25",
                    )}
                  />
                ))}
              </div>
            </>
          )}

          <button
            ref={btnRef}
            type="button"
            onClick={onAdd}
            aria-label={ui.product.add}
            className="absolute bottom-3 end-3 z-20 grid h-10 w-10 place-items-center rounded-full bg-brand text-white shadow-[0_8px_24px_-10px_rgba(22,91,255,.72)] transition-transform hover:scale-105 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 focus-visible:ring-offset-2"
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
          </button>

          <div className="absolute inset-x-0 bottom-0 hidden translate-y-2 opacity-0 transition-all duration-300 motion-reduce:transition-none sm:block sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
            <div className="flex gap-1.5 p-3 pe-14">
              <button
                type="button"
                onClick={() => setQuickOpen(true)}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full border border-hairline bg-background/95 text-xs font-semibold text-foreground shadow-soft backdrop-blur transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/50"
              >
                <Eye className="h-3.5 w-3.5" aria-hidden />
                {ui.product.quickView}
              </button>
            </div>
          </div>
        </div>

        <Link
          to="/product/$slug"
          params={{ slug: product.slug }}
          className="block flex-1 space-y-2 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 sm:p-4"
        >
          {product.brand && (
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
              {product.brand}
            </p>
          )}
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{product.title}</h3>

          {(product.rating ?? 0) > 0 && (
            <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
              <span className="font-semibold text-foreground">{product.rating?.toFixed(1)}</span>
              {product.reviews ? <span>({product.reviews.toLocaleString()})</span> : null}
            </div>
          )}

          <div className="flex items-baseline gap-2 pt-1">
            <span className="font-display text-base font-extrabold text-foreground">
              {format(product.price)}
            </span>
            {product.compareAt && product.compareAt > product.price && (
              <span className="text-[11px] text-muted-foreground line-through">
                {format(product.compareAt)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 pt-1">
            {product.freeShipping && (
              <span className="inline-flex items-center gap-1 rounded-md bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand">
                <Truck className="h-3 w-3" aria-hidden />
                {ui.product.freeShipping}
              </span>
            )}
            {product.fastDelivery && (
              <span className="inline-flex items-center gap-1 rounded-md bg-conversion/10 px-1.5 py-0.5 text-[10px] font-semibold text-conversion">
                <Zap className="h-3 w-3" aria-hidden />
                {ui.product.fastDelivery}
              </span>
            )}
          </div>
        </Link>

        {tickerItems.length > 0 && (
          <div className="overflow-hidden border-t border-conversion/15 bg-conversion-soft/70 py-1.5 text-[10px] font-bold text-conversion">
            <div className="gt-product-ticker-track flex w-max items-center gap-5 whitespace-nowrap px-3">
              {[0, 1].map((copyIndex) => (
                <span
                  key={copyIndex}
                  className="flex items-center gap-5"
                  aria-hidden={copyIndex === 1}
                >
                  {tickerItems.map((item) => (
                    <span key={`${copyIndex}-${item}`} className="inline-flex items-center gap-1.5">
                      <Sparkles className="h-3 w-3" aria-hidden />
                      {item}
                    </span>
                  ))}
                </span>
              ))}
            </div>
          </div>
        )}
      </article>

      {quickOpen && <QuickViewModal product={product} onClose={() => setQuickOpen(false)} />}
    </>
  );
}
