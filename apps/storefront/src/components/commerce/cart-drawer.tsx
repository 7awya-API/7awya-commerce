"use client";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShieldCheck, ShoppingBag, Tag, Trash2, Truck, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useCart, useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { getMarketUi, interpolate } from "@/lib/commerce/market-ui";
import { cn } from "@/lib/utils";

export function CartDrawer() {
  const { lines, subtotal, setQty, remove, open, setOpen, count } = useCart();
  const { format, country } = useCountry();
  const { locale, dir } = useLanguage();
  const ui = getMarketUi(locale);
  const [coupon, setCoupon] = useState("");
  const [applied, setApplied] = useState<{ code: string; pct: number } | null>(null);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const localizedCountryName = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" }).of(country.code) || country.name;
    } catch {
      return country.name;
    }
  }, [country.code, country.name, locale]);

  const discount = applied ? subtotal * (applied.pct / 100) : 0;
  const total = Math.max(0, subtotal - discount);

  const applyCoupon = () => {
    const code = coupon.trim().toUpperCase();
    if (!code) return;
    setApplied({ code, pct: 0 });
  };

  const side = dir === "rtl" ? "left-0" : "right-0";
  const slideFrom = dir === "rtl" ? -100 : 100;

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-[80] bg-foreground/40 backdrop-blur-sm"
            onClick={() => setOpen(false)}
          />
          <motion.aside
            key="panel"
            initial={{ x: `${slideFrom}%` }}
            animate={{ x: 0 }}
            exit={{ x: `${slideFrom}%` }}
            transition={{ type: "spring", stiffness: 320, damping: 36 }}
            className={cn(
              "fixed top-0 z-[81] flex h-full w-full max-w-md flex-col glass-strong",
              side,
            )}
            aria-label={ui.cart.title}
          >
            <div className="flex items-center justify-between border-b border-hairline px-5 py-4">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4" />
                <h2 className="font-display text-base font-extrabold">{ui.cart.title}</h2>
                <span className="rounded-full bg-foreground px-2 py-0.5 text-[11px] font-bold text-background">
                  {count}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground hover:bg-surface"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-hairline bg-surface/40 px-5 py-3 text-[11px] font-medium text-muted-foreground">
              <Truck className="h-3.5 w-3.5 shrink-0 text-brand" />
              <span>
                {ui.cart.shipping}: {ui.cart.atCheckout} · {localizedCountryName}
              </span>
            </div>

            <div className="flex-1 overflow-y-auto">
              {lines.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center gap-3 px-6 py-12 text-center">
                  <div className="grid h-14 w-14 place-items-center rounded-full bg-surface text-muted-foreground">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <h3 className="font-display text-base font-bold">{ui.cart.empty}</h3>
                  <p className="text-sm text-muted-foreground">{ui.cart.emptyHint}</p>
                  <Link
                    to="/catalog"
                    onClick={() => setOpen(false)}
                    className="mt-2 inline-flex h-10 items-center justify-center rounded-full bg-foreground px-5 text-sm font-semibold text-background"
                  >
                    {ui.cart.startShopping}
                  </Link>
                </div>
              ) : (
                <ul className="divide-y divide-hairline px-5">
                  <AnimatePresence initial={false}>
                    {lines.map((line) => (
                      <motion.li
                        key={line.id}
                        layout
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: dir === "rtl" ? -40 : 40 }}
                        transition={{ duration: 0.25 }}
                        className="flex gap-3 py-4"
                      >
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-surface">
                          <img
                            src={line.product.image}
                            alt={line.product.title}
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-cover"
                          />
                        </div>
                        <div className="flex min-w-0 flex-1 flex-col">
                          <div className="flex items-start justify-between gap-2">
                            <p className="line-clamp-2 text-sm font-semibold leading-snug">
                              {line.product.title}
                            </p>
                            <button
                              type="button"
                              onClick={() => remove(line.id)}
                              className="text-muted-foreground transition-colors hover:text-destructive"
                              aria-label={ui.cart.remove}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          {line.product.brand && (
                            <p className="mt-0.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                              {line.product.brand}
                            </p>
                          )}
                          <div className="mt-auto flex items-center justify-between pt-2">
                            <div className="inline-flex items-center rounded-full border border-hairline">
                              <button
                                type="button"
                                onClick={() => setQty(line.id, line.qty - 1)}
                                aria-label={ui.cart.decrease}
                                className="inline-flex h-7 w-7 items-center justify-center text-foreground hover:bg-surface"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <motion.span
                                key={line.qty}
                                initial={{ scale: 0.7, opacity: 0.5 }}
                                animate={{ scale: 1, opacity: 1 }}
                                transition={{ type: "spring", stiffness: 500, damping: 22 }}
                                className="w-7 text-center text-xs font-bold"
                              >
                                {line.qty}
                              </motion.span>
                              <button
                                type="button"
                                onClick={() => setQty(line.id, line.qty + 1)}
                                aria-label={ui.cart.increase}
                                className="inline-flex h-7 w-7 items-center justify-center text-foreground hover:bg-surface"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <motion.span
                              key={line.qty + ":" + line.product.price}
                              initial={{ y: -4, opacity: 0 }}
                              animate={{ y: 0, opacity: 1 }}
                              className="font-display text-sm font-extrabold"
                            >
                              {format(line.product.price * line.qty)}
                            </motion.span>
                          </div>
                        </div>
                      </motion.li>
                    ))}
                  </AnimatePresence>
                </ul>
              )}
            </div>

            {lines.length > 0 && (
              <div className="space-y-3 border-t border-hairline bg-surface/40 px-5 py-4">
                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <Tag className="pointer-events-none absolute start-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                    <input
                      value={coupon}
                      onChange={(event) => setCoupon(event.target.value)}
                      placeholder={ui.cart.couponCode}
                      className="h-10 w-full rounded-full border border-hairline bg-background ps-9 pe-3 text-sm outline-none transition-colors focus:border-brand"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={applyCoupon}
                    className="h-10 rounded-full bg-foreground px-4 text-xs font-bold text-background"
                  >
                    {ui.cart.apply}
                  </button>
                </div>
                {applied && (
                  <p
                    className={cn(
                      "text-[11px] font-semibold",
                      applied.pct > 0 ? "text-conversion" : "text-destructive",
                    )}
                  >
                    {applied.pct > 0 ? `${applied.code} (-${applied.pct}%)` : ui.cart.invalidCode}
                  </p>
                )}

                <div className="space-y-1 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>{ui.cart.subtotal}</span>
                    <motion.span
                      key={subtotal}
                      initial={{ y: -3, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="font-semibold text-foreground"
                    >
                      {format(subtotal)}
                    </motion.span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-conversion">
                      <span>{ui.cart.discount}</span>
                      <span>-{format(discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-muted-foreground">
                    <span>{ui.cart.shipping}</span>
                    <span>{ui.cart.atCheckout}</span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between border-t border-hairline pt-2">
                    <span className="font-display text-sm font-bold">{ui.cart.total}</span>
                    <motion.span
                      key={total}
                      initial={{ y: -3, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className="font-display text-lg font-extrabold"
                    >
                      {format(total)}
                    </motion.span>
                  </div>
                </div>

                <Link
                  to="/checkout"
                  onClick={() => setOpen(false)}
                  className="inline-flex h-12 w-full items-center justify-center rounded-full bg-foreground font-semibold text-background transition-transform hover:scale-[1.01]"
                >
                  {ui.cart.checkout}
                </Link>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                  <ShieldCheck className="h-3 w-3" />
                  {ui.cart.secureCheckout} ·{" "}
                  {interpolate(ui.cart.shippingTo, { country: localizedCountryName })}
                </p>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
