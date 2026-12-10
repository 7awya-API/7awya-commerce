"use client";

import { Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  Eye,
  Flame,
  Heart,
  ImageIcon,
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
import { getAutomotiveVerificationClaim } from "@/lib/commerce/automotive-verification";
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
  const automotiveClaim = getAutomotiveVerificationClaim(product.automotiveVerification, locale);

  return (
    <>
      <article
        data-arrowless-card
        data-commerce-product-card
        className="gt-commerce-product-card group relative flex h-full flex-col overflow-hidden rounded-[22px] border border-hairline bg-card shadow-[0_12px_36px_-30px_rgba(43,120,77,.10)] transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-1 hover:border-brand/30 hover:shadow-[0_24px_55px_-30px_rgba(43,120,77,.10)] focus-within:border-brand/30 focus-within:shadow-elevated"
      >
        <div
          className="relative aspect-square overflow-hidden border-b border-hairline bg-[#f2f6f2]"
          data-product-media-slot
        >
          <Link
            to="/product/$slug"
            params={{ slug: product.slug }}
            aria-label={product.title}
            className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50"
          >
            <div
              className="absolute inset-0 grid place-items-center bg-surface text-muted-foreground/40"
              aria-hidden
              data-coded-product-placeholder
            >
              <ImageIcon className="h-10 w-10" strokeWidth={1.4} />
            </div>
            {hasImage ? (
              <img
                src={image}
                alt={product.imageAlt || product.title}
                width={480}
                height={480}
                sizes="(max-width: 767px) 50vw, (max-width: 1279px) 25vw, 260px"
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : "auto"}
                decoding="async"
                className="absolute inset-0 h-full w-full object-contain bg-[#f2f6f2] p-3"
                onError={(event) => {
                  event.currentTarget.style.display = "none";
                }}
              />
            ) : null}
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

          {hasGallery ? (
            <div
              className="absolute inset-x-0 bottom-3 z-10 flex justify-center gap-1.5"
              aria-label={arabic ? "صور المنتج" : "Product images"}
              data-product-gallery-dots
            >
              {images.map((source, index) => (
                <button
                  key={`${source}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  aria-label={`${arabic ? "صورة" : "Image"} ${index + 1}`}
                  aria-current={index === activeImage ? "true" : undefined}
                  className={cn(
                    "h-2 rounded-full bg-background/85 shadow-sm ring-1 ring-foreground/10 transition-[width,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand",
                    index === activeImage ? "w-5 bg-brand" : "w-2",
                  )}
                />
              ))}
            </div>
          ) : null}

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
          className="gt-commerce-card-details block flex-1 p-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand/50 sm:p-4"
        >
          <p
            className="truncate text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground"
            data-product-brand-slot
            aria-hidden={product.brand ? undefined : true}
          >
            {product.brand ?? ""}
          </p>
          <h3 className="line-clamp-2 text-sm font-semibold leading-snug" data-product-title-slot>
            {product.title}
          </h3>

          <div
            className="flex items-center gap-1 overflow-hidden text-[11px] text-muted-foreground"
            data-product-rating-slot
            aria-hidden={(product.rating ?? 0) > 0 ? undefined : true}
          >
            {(product.rating ?? 0) > 0 ? (
              <>
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden />
                <span className="font-semibold text-foreground">{product.rating?.toFixed(1)}</span>
                {product.reviews ? <span>({product.reviews.toLocaleString()})</span> : null}
              </>
            ) : null}
          </div>

          <div className="flex items-baseline gap-2 overflow-hidden" data-product-price-slot>
            <span className="font-display text-base font-extrabold text-foreground">
              {format(product.price)}
            </span>
            {product.compareAt && product.compareAt > product.price && (
              <span className="text-[11px] text-muted-foreground line-through">
                {format(product.compareAt)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-hidden" data-product-metadata-slot>
            {automotiveClaim ? (
              <span
                className="inline-flex shrink-0 items-center gap-1 rounded-md bg-brand-soft px-1.5 py-0.5 text-[10px] font-semibold text-brand"
                title={automotiveClaim.detail}
                data-automotive-verification={product.automotiveVerification?.claim}
              >
                <BadgeCheck className="h-3 w-3" aria-hidden />
                {automotiveClaim.label}
              </span>
            ) : null}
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

        <div
          className={cn(
            "h-7 overflow-hidden border-t py-1.5 text-[10px] font-bold",
            tickerItems.length > 0
              ? "border-conversion/15 bg-conversion-soft/70 text-conversion"
              : "border-transparent bg-transparent text-transparent",
          )}
          data-product-ticker-slot
          aria-hidden={tickerItems.length > 0 ? undefined : true}
        >
          {tickerItems.length > 0 ? (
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
          ) : null}
        </div>
      </article>

      {quickOpen && <QuickViewModal product={product} onClose={() => setQuickOpen(false)} />}
    </>
  );
}
