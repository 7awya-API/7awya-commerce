"use client";
import { Heart, ShoppingBag, Star, Truck, X, Zap } from "lucide-react";
import { useEffect, useId, useRef } from "react";
import { useCart, useCountry, useWishlist, type Product } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { getMarketUi } from "@/lib/commerce/market-ui";
import { cn } from "@/lib/utils";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function QuickViewModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const { locale } = useLanguage();
  const ui = getMarketUi(locale);
  const { add, setOpen } = useCart();
  const { format } = useCountry();
  const wish = useWishlist();
  const addRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const previousActive =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
        (element) => !element.hasAttribute("disabled") && element.tabIndex !== -1,
      );
      if (focusable.length === 0) {
        event.preventDefault();
        panel.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKey);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      backdropRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 180,
        easing: "ease-out",
      });
      panelRef.current?.animate(
        [
          { opacity: 0, transform: "translateY(20px) scale(.97)" },
          { opacity: 1, transform: "translateY(0) scale(1)" },
        ],
        { duration: 260, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }

    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previousActive?.focus();
    };
  }, [onClose]);

  const discount =
    product.compareAt && product.compareAt > product.price
      ? Math.round(((product.compareAt - product.price) / product.compareAt) * 100)
      : 0;

  const onAdd = () => {
    const rect = addRef.current?.getBoundingClientRect() ?? null;
    add(product, 1, undefined, rect ?? undefined);
    onClose();
    setOpen(true);
  };

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-foreground/40 px-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative grid w-full max-w-3xl overflow-hidden rounded-2xl glass-strong sm:grid-cols-2"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={locale.startsWith("ar") ? "إغلاق العرض السريع" : "Close quick view"}
          className="absolute end-3 top-3 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full bg-background/95 text-foreground shadow-soft transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>

        <div className="relative aspect-square bg-surface sm:aspect-auto">
          {product.image?.trim() ? (
            <img
              src={product.image}
              alt={product.imageAlt || product.title}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="h-full w-full bg-card" aria-hidden />
          )}
          {discount > 0 && (
            <span className="absolute start-3 top-3 rounded-full bg-conversion px-2.5 py-1 text-[11px] font-extrabold text-conversion-foreground">
              -{discount}%
            </span>
          )}
        </div>

        <div className="flex flex-col gap-4 p-6">
          {product.brand && (
            <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
              {product.brand}
            </p>
          )}
          <h2 id={titleId} className="font-display text-xl font-extrabold leading-tight">
            {product.title}
          </h2>

          {(product.rating ?? 0) > 0 && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Star className="h-3.5 w-3.5 fill-conversion text-conversion" aria-hidden />
              <span className="font-semibold text-foreground">{product.rating?.toFixed(1)}</span>
              {product.reviews ? (
                <span>
                  • {product.reviews.toLocaleString()} {ui.product.reviews}
                </span>
              ) : null}
            </div>
          )}

          <div className="flex items-baseline gap-3">
            <span className="font-display text-2xl font-extrabold">{format(product.price)}</span>
            {product.compareAt && product.compareAt > product.price && (
              <span className="text-sm text-muted-foreground line-through">
                {format(product.compareAt)}
              </span>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5">
            {product.freeShipping && (
              <span className="inline-flex items-center gap-1 rounded-md bg-brand-soft px-2 py-1 text-[11px] font-semibold text-brand">
                <Truck className="h-3 w-3" aria-hidden />
                {ui.product.freeShipping}
              </span>
            )}
            {product.fastDelivery && (
              <span className="inline-flex items-center gap-1 rounded-md bg-conversion/10 px-2 py-1 text-[11px] font-semibold text-conversion">
                <Zap className="h-3 w-3" aria-hidden />
                {ui.product.fastDelivery}
              </span>
            )}
          </div>

          <div className="mt-auto flex gap-2 pt-4">
            <button
              ref={addRef}
              type="button"
              onClick={onAdd}
              className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-foreground text-sm font-semibold text-background transition-transform hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50"
            >
              <ShoppingBag className="h-4 w-4" aria-hidden />
              {ui.product.addToCart}
            </button>
            <button
              type="button"
              onClick={() => wish.toggle(product)}
              aria-label={ui.product.wishlist}
              aria-pressed={wish.has(product.id)}
              className={cn(
                "inline-flex h-11 w-11 items-center justify-center rounded-full border border-hairline transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/50",
                wish.has(product.id)
                  ? "border-destructive/40 text-destructive"
                  : "text-foreground hover:border-foreground/30",
              )}
            >
              <Heart
                className="h-4 w-4"
                fill={wish.has(product.id) ? "currentColor" : "none"}
                aria-hidden
              />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
