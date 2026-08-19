"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CircleDollarSign, Globe2, RefreshCw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { MARKET_GROUPS } from "@/lib/commerce/markets";
import { cn } from "@/lib/utils";

export function CountrySwitcher({ compact = false }: { compact?: boolean }) {
  const {
    country,
    countries,
    setCountry,
    displayCurrencyCode,
    storeCurrencyCode,
    conversionRate,
    isConverted,
    fxStatus,
    fxUpdatedAt,
  } = useCountry();
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const ar = lang === "ar";

  useEffect(() => {
    const onDocumentMouseDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocumentMouseDown);
    return () => document.removeEventListener("mousedown", onDocumentMouseDown);
  }, []);

  const rateUpdatedLabel = fxUpdatedAt
    ? new Intl.DateTimeFormat(ar ? "ar" : "en", {
        month: "short",
        day: "numeric",
      }).format(new Date(fxUpdatedAt))
    : null;

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ar ? "اختر الدولة وعملة عرض الأسعار" : "Choose country and display currency"}
        className={cn(
          "group inline-flex items-center rounded-full border border-hairline bg-background/90 font-semibold shadow-sm backdrop-blur transition-all hover:-translate-y-px hover:border-gold/45 hover:bg-surface hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/35",
          compact ? "h-9 gap-1.5 px-2" : "h-10 gap-2 px-3",
        )}
      >
        <span
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface text-base leading-none shadow-inner"
          aria-hidden
        >
          {country.flag}
        </span>
        {!compact && (
          <span className="max-w-28 truncate text-xs">{ar ? country.nameAr : country.name}</span>
        )}
        <span className="inline-flex items-center gap-1 rounded-full bg-gold/10 px-1.5 py-0.5 text-[10px] font-extrabold text-gold">
          <span>{country.symbol}</span>
          <span className="hidden sm:inline">{country.currency}</span>
        </span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="absolute end-0 z-[70] mt-2 w-[min(23rem,calc(100vw-1rem))] overflow-hidden rounded-2xl glass-popover"
            role="listbox"
          >
            <div className="flex items-center gap-3 border-b border-hairline px-4 py-3.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                <Globe2 className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-extrabold">
                  {ar ? "الدولة وعملة عرض الأسعار" : "Country & display currency"}
                </p>
                <p className="mt-0.5 text-[11px] text-muted-foreground">
                  {ar
                    ? "غيّر السوق لتحديث الأسعار المعروضة تلقائيًا"
                    : "Change market to update displayed prices automatically"}
                </p>
              </div>
            </div>

            <div className="max-h-[min(62vh,31rem)] overflow-y-auto py-2">
              {MARKET_GROUPS.map((group) => {
                const groupCountries = countries.filter((item) => item.group === group.id);
                if (groupCountries.length === 0) return null;

                return (
                  <section key={group.id} aria-label={ar ? group.nameAr : group.name}>
                    <p className="px-4 pb-1.5 pt-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted-foreground">
                      {ar ? group.nameAr : group.name}
                    </p>
                    <ul>
                      {groupCountries.map((candidate) => {
                        const active = candidate.code === country.code;
                        return (
                          <li key={candidate.code}>
                            <button
                              type="button"
                              onClick={() => {
                                setCountry(candidate.code);
                                setOpen(false);
                              }}
                              className={cn(
                                "flex w-full items-center gap-3 px-4 py-2.5 text-start transition-colors hover:bg-surface focus-visible:outline-none focus-visible:bg-surface focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring/50",
                                active && "bg-brand-soft/70",
                              )}
                              role="option"
                              aria-selected={active}
                            >
                              <span className="text-xl leading-none" aria-hidden>
                                {candidate.flag}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-bold">
                                  {ar ? candidate.nameAr : candidate.name}
                                </span>
                                <span className="mt-0.5 block text-[10px] text-muted-foreground">
                                  {candidate.currency}
                                </span>
                              </span>
                              <span className="inline-flex min-w-16 items-center justify-end gap-2">
                                <span className="rounded-lg border border-hairline bg-background px-2 py-1 text-xs font-extrabold text-foreground shadow-sm">
                                  {candidate.symbol}
                                </span>
                                {active ? (
                                  <Check className="h-4 w-4 text-brand" aria-hidden />
                                ) : (
                                  <span className="h-4 w-4" aria-hidden />
                                )}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}
            </div>

            <div className="space-y-2 border-t border-hairline bg-surface/45 px-4 py-3 text-[10px] leading-5 text-muted-foreground">
              <div className="flex items-start gap-2">
                {fxStatus === "loading" ? (
                  <RefreshCw
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 animate-spin text-brand"
                    aria-hidden
                  />
                ) : (
                  <CircleDollarSign
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-brand"
                    aria-hidden
                  />
                )}
                <span>
                  {fxStatus === "loading"
                    ? ar
                      ? "جارٍ تحديث أسعار الصرف..."
                      : "Refreshing exchange rates..."
                    : isConverted && conversionRate
                      ? ar
                        ? `تحويل تلقائي ${storeCurrencyCode} ← ${displayCurrencyCode}${rateUpdatedLabel ? ` · تحديث ${rateUpdatedLabel}` : ""}`
                        : `Automatic ${storeCurrencyCode} → ${displayCurrencyCode} conversion${rateUpdatedLabel ? ` · updated ${rateUpdatedLabel}` : ""}`
                      : fxStatus === "unavailable"
                        ? ar
                          ? "تعذر تحديث سعر الصرف؛ تُعرض عملة المتجر الأصلية بأمان."
                          : "Exchange rate unavailable; original store currency is shown safely."
                        : ar
                          ? `عملة العرض الحالية: ${displayCurrencyCode || country.currency}`
                          : `Current display currency: ${displayCurrencyCode || country.currency}`}
                </span>
              </div>

              <p>
                {ar
                  ? "التحويل مخصص لعرض السعر. تظل عملة التحصيل النهائية وفق إعداد WooCommerce حتى تفعيل التسوية متعددة العملات."
                  : "Conversion is for price display. Final settlement remains in the WooCommerce store currency until multi-currency settlement is enabled."}
              </p>
              <a
                href="https://www.exchangerate-api.com"
                target="_blank"
                rel="noreferrer noopener"
                className="inline-flex font-semibold text-foreground/70 underline decoration-hairline underline-offset-2 hover:text-foreground"
              >
                {ar ? "بيانات الصرف: ExchangeRate-API" : "FX data: ExchangeRate-API"}
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
