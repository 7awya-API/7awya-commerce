import { Link } from "@tanstack/react-router";
import { BadgeCheck, Check, Heart, ImageIcon, Plus, Star, Truck, Zap } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCart, useCountry, useWishlist } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { toProduct, type CatalogProduct } from "@/lib/api/catalog.functions";
import { getAutomotiveVerificationClaim } from "@/lib/commerce/automotive-verification";
import { cn } from "@/lib/utils";

export function MobileReferenceProductCard({
  product,
  compact = false,
  priority = false,
}: {
  product: CatalogProduct;
  compact?: boolean;
  priority?: boolean;
}) {
  const { lang, locale } = useLanguage();
  const { format } = useCountry();
  const cart = useCart();
  const wishlist = useWishlist();
  const mapped = toProduct(product, lang);
  const wished = wishlist.has(mapped.id);
  const [added, setAdded] = useState(false);
  const feedbackTimer = useRef<number | null>(null);
  const discount =
    mapped.compareAt && mapped.compareAt > mapped.price
      ? Math.round(((mapped.compareAt - mapped.price) / mapped.compareAt) * 100)
      : 0;
  const automotiveClaim = getAutomotiveVerificationClaim(mapped.automotiveVerification, locale);

  useEffect(
    () => () => {
      if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    },
    [],
  );

  const addToCart = () => {
    cart.add(mapped, 1);
    setAdded(true);
    if (feedbackTimer.current !== null) window.clearTimeout(feedbackTimer.current);
    feedbackTimer.current = window.setTimeout(() => setAdded(false), 900);
  };

  return (
    <article
      data-reference-product-card
      data-product-card-geometry="mobile-286"
      data-added={added ? "true" : "false"}
      className={cn(
        "relative min-w-0 overflow-hidden rounded-2xl border border-neutral-200/80 bg-white text-neutral-950 shadow-[0_10px_28px_-24px_rgba(244,119,33,.28)] transition-[transform,box-shadow,border-color] duration-200 active:scale-[.985]",
        compact ? "w-[142px]" : "w-[154px]",
      )}
    >
      <div className="relative overflow-hidden bg-[linear-gradient(145deg,#17191E,#111317)]">
        <Link
          to="/product/$slug"
          params={{ slug: mapped.slug }}
          aria-label={mapped.title}
          className="block aspect-[.9] w-full overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#F47721]/40"
        >
          <div
            className="absolute inset-0 grid place-items-center text-neutral-300"
            aria-hidden
            data-coded-product-placeholder
          >
            <ImageIcon className="h-8 w-8" />
          </div>
          {mapped.image ? (
            <img
              src={mapped.image}
              alt={mapped.title}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              decoding={priority ? "sync" : "async"}
              className="relative h-full w-full object-contain p-1.5 transition-transform duration-300 ease-out motion-reduce:transition-none active:scale-[1.025]"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : null}
        </Link>

        <div
          className="pointer-events-none absolute inset-0 bg-[linear-gradient(120deg,transparent_30%,rgba(255,255,255,.72)_50%,transparent_70%)] opacity-0 transition-opacity duration-300 active:opacity-100"
          aria-hidden
        />

        {mapped.badge && (
          <span className="absolute start-1.5 top-1.5 rounded-full bg-[#F47721] px-2 py-0.5 text-[8px] font-extrabold text-white shadow-sm">
            {lang === "ar" ? "اختيار مميز" : "Featured"}
          </span>
        )}

        <button
          type="button"
          aria-label={lang === "ar" ? "المفضلة" : "Wishlist"}
          aria-pressed={wished}
          onClick={() => wishlist.toggle(mapped)}
          className={cn(
            "absolute end-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full border border-white/70 bg-white/95 shadow-sm backdrop-blur transition-[transform,color] active:scale-90",
            wished ? "text-[#F47721]" : "text-neutral-700",
          )}
        >
          <Heart className="h-3.5 w-3.5" fill={wished ? "currentColor" : "none"} aria-hidden />
        </button>

        <button
          type="button"
          aria-label={
            added
              ? lang === "ar"
                ? "تمت الإضافة إلى السلة"
                : "Added to cart"
              : lang === "ar"
                ? "أضف إلى السلة"
                : "Add to cart"
          }
          onClick={addToCart}
          className={cn(
            "absolute bottom-1.5 start-1.5 grid h-8 w-8 place-items-center rounded-lg border shadow-sm transition-[transform,background-color,color,border-color] active:scale-90",
            added
              ? "border-[#F47721] bg-[#F47721] text-white"
              : "border-neutral-200 bg-white text-neutral-950",
          )}
        >
          {added ? (
            <Check className="h-4 w-4" aria-hidden />
          ) : (
            <Plus className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>

      <div className="gt-mobile-product-card-body px-2 pb-2.5 pt-2">
        <Link
          to="/product/$slug"
          params={{ slug: mapped.slug }}
          className="block rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F47721]/35"
        >
          <h3
            className="line-clamp-2 text-[10px] font-semibold leading-4 text-neutral-800"
            data-product-title-slot
          >
            {mapped.title || (lang === "ar" ? "منتج GARHY TECH" : "GARHY TECH product")}
          </h3>
        </Link>

        <div
          className="flex flex-wrap items-baseline gap-1 overflow-hidden"
          data-product-price-slot
        >
          <strong className="text-[13px] font-black">{format(mapped.price)}</strong>
          {mapped.compareAt && mapped.compareAt > mapped.price ? (
            <span className="text-[8px] text-neutral-600 line-through">
              {format(mapped.compareAt)}
            </span>
          ) : null}
          {discount > 0 ? (
            <span className="rounded-full bg-[#fff0e5] px-1.5 py-0.5 text-[8px] font-extrabold text-[#F47721]">
              -{discount}%
            </span>
          ) : null}
        </div>

        <div
          className="flex items-center gap-1 overflow-hidden text-[8px] text-neutral-500"
          data-product-rating-slot
          aria-hidden={(mapped.rating ?? 0) > 0 ? undefined : true}
        >
          {(mapped.rating ?? 0) > 0 ? (
            <>
              <span className="font-bold text-neutral-700">{mapped.rating?.toFixed(1)}</span>
              <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" aria-hidden />
              {mapped.reviews ? <span>({mapped.reviews})</span> : null}
            </>
          ) : null}
        </div>

        <div
          className="flex items-center gap-1 overflow-hidden"
          data-product-metadata-slot
          aria-hidden={
            !automotiveClaim && !mapped.fastDelivery && !mapped.freeShipping ? true : undefined
          }
        >
          {automotiveClaim ? (
            <span
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#fff0e5] px-1.5 py-0.5 text-[8px] font-extrabold text-[#F47721]"
              title={automotiveClaim.detail}
              data-automotive-verification={mapped.automotiveVerification?.claim}
            >
              <BadgeCheck className="h-2.5 w-2.5" aria-hidden />
              {automotiveClaim.label}
            </span>
          ) : null}
          {mapped.fastDelivery || mapped.freeShipping ? (
            <>
              {mapped.fastDelivery ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#fff0e5] px-1.5 py-0.5 text-[8px] font-extrabold text-[#F47721]">
                  <Zap className="h-2.5 w-2.5" aria-hidden />
                  {lang === "ar" ? "توصيل سريع" : "Fast delivery"}
                </span>
              ) : null}
              {mapped.freeShipping ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#f2f2f2] px-1.5 py-0.5 text-[8px] font-extrabold text-[#303238]">
                  <Truck className="h-2.5 w-2.5" aria-hidden />
                  {lang === "ar" ? "شحن مجاني" : "Free shipping"}
                </span>
              ) : null}
            </>
          ) : null}
        </div>
      </div>
    </article>
  );
}
