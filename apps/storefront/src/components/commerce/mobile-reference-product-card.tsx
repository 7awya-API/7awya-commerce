import { Heart, ImageIcon, Plus, Star } from "lucide-react";
import { useCart, useCountry, useWishlist } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { toProduct, type CatalogProduct } from "@/lib/api/catalog.functions";
import { cn } from "@/lib/utils";

export function MobileReferenceProductCard({
  product,
  compact = false,
}: {
  product: CatalogProduct;
  compact?: boolean;
}) {
  const { lang } = useLanguage();
  const { format } = useCountry();
  const cart = useCart();
  const wishlist = useWishlist();
  const mapped = toProduct(product, lang);
  const wished = wishlist.has(mapped.id);
  const discount =
    mapped.compareAt && mapped.compareAt > mapped.price
      ? Math.round(((mapped.compareAt - mapped.price) / mapped.compareAt) * 100)
      : 0;

  return (
    <article
      data-reference-product-card
      className={cn(
        "relative min-w-0 overflow-hidden bg-white text-neutral-950",
        compact ? "w-[142px]" : "w-[154px]",
      )}
    >
      <div className="relative overflow-hidden rounded-xl bg-[#f7f7f7]">
        <div className="aspect-[.9] w-full">
          {mapped.image ? (
            <img
              src={mapped.image}
              alt={mapped.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-contain p-1.5"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <div className="grid h-full w-full place-items-center text-neutral-300" aria-hidden>
              <ImageIcon className="h-8 w-8" />
            </div>
          )}
        </div>

        {mapped.badge && (
          <span className="absolute start-1.5 top-1.5 rounded bg-[#075f4d] px-1.5 py-0.5 text-[8px] font-extrabold text-white">
            {lang === "ar" ? "اختيار مميز" : "Featured"}
          </span>
        )}

        <button
          type="button"
          aria-label={lang === "ar" ? "المفضلة" : "Wishlist"}
          aria-pressed={wished}
          onClick={() => wishlist.toggle(mapped)}
          className="absolute end-1.5 top-1.5 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-neutral-700 shadow-sm"
        >
          <Heart className="h-3.5 w-3.5" fill={wished ? "currentColor" : "none"} />
        </button>

        <button
          type="button"
          aria-label={lang === "ar" ? "أضف إلى السلة" : "Add to cart"}
          onClick={() => {
            cart.add(mapped, 1);
          }}
          className="absolute bottom-1.5 start-1.5 grid h-8 w-8 place-items-center rounded-lg border border-neutral-200 bg-white text-neutral-950 shadow-sm active:scale-95"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>

      <div className="px-0.5 pb-2 pt-1.5">
        <h3 className="line-clamp-2 min-h-8 text-[10px] font-medium leading-4 text-neutral-800">
          {mapped.title || (lang === "ar" ? "منتج GARHY TECH" : "GARHY TECH product")}
        </h3>

        <div className="mt-1 flex flex-wrap items-baseline gap-1">
          <strong className="text-[13px] font-black">{format(mapped.price)}</strong>
          {mapped.compareAt && mapped.compareAt > mapped.price ? (
            <span className="text-[8px] text-neutral-400 line-through">
              {format(mapped.compareAt)}
            </span>
          ) : null}
          {discount > 0 ? (
            <span className="text-[8px] font-extrabold text-emerald-600">{discount}%</span>
          ) : null}
        </div>

        {(mapped.rating ?? 0) > 0 ? (
          <div className="mt-1 flex items-center gap-1 text-[8px] text-neutral-500">
            <span className="font-bold text-neutral-700">{mapped.rating?.toFixed(1)}</span>
            <Star className="h-2.5 w-2.5 fill-emerald-600 text-emerald-600" />
            {mapped.reviews ? <span>({mapped.reviews})</span> : null}
          </div>
        ) : null}

        {mapped.fastDelivery || mapped.freeShipping ? (
          <span className="mt-1.5 inline-flex rounded-sm bg-[#ffed00] px-1.5 py-0.5 text-[8px] font-black text-neutral-950">
            {lang === "ar" ? "إكسبرس" : "EXPRESS"}
          </span>
        ) : null}
      </div>
    </article>
  );
}
