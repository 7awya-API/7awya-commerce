"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CircleDollarSign, Globe2, RefreshCw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { COUNTRIES } from "@/lib/commerce/markets";
import { cn } from "@/lib/utils";

function marketSelectorCopy(locale: string) {
  const arabic = locale.toLowerCase().startsWith("ar");
  return arabic
    ? {
        label: "اختر الدولة وعملة عرض الأسعار",
        title: "اختر دولتك",
        subtitle: "اختر السوق لتحديث العملة والأسعار المعروضة",
        close: "إغلاق",
        currentCurrency: "عملة العرض",
        refreshing: "جارٍ تحديث سعر الصرف...",
        unavailable: "تعذر تحديث سعر الصرف مؤقتًا",
        disclaimer:
          "تحويل السعر للعرض فقط، وتظل التسوية النهائية وفق عملة متجر WooCommerce حتى تفعيل multi-currency settlement.",
        fxData: "ExchangeRate-API",
      }
    : {
        label: "Choose country and display currency",
        title: "Choose your country",
        subtitle: "Select a market to update currency and displayed prices",
        close: "Close",
        currentCurrency: "Display currency",
        refreshing: "Refreshing exchange rate...",
        unavailable: "Exchange rate is temporarily unavailable",
        disclaimer:
          "Price conversion is for display only; final settlement remains in the WooCommerce store currency until multi-currency settlement is enabled.",
        fxData: "ExchangeRate-API",
      };
}

export function CountrySwitcher({ compact = false }: { compact?: boolean }) {
  const { country, setCountry, displayCurrencyCode, fxStatus } = useCountry();
  const { locale } = useLanguage();
  const arabic = locale.toLowerCase().startsWith("ar");
  const copy = marketSelectorCopy(locale);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocumentMouseDown = (event: MouseEvent) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDocumentMouseDown);
    return () => document.removeEventListener("mousedown", onDocumentMouseDown);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    const mobile = window.matchMedia("(max-width: 639px)").matches;
    const previousOverflow = document.body.style.overflow;
    if (mobile) document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (mobile) document.body.style.overflow = previousOverflow;
    };
  }, [open]);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={copy.label}
        data-garhy-market-trigger
        className={cn(
          "group inline-flex items-center rounded-full border border-hairline bg-background/95 font-semibold shadow-sm backdrop-blur transition-all hover:-translate-y-px hover:border-brand/35 hover:bg-surface hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/25",
          compact ? "h-9 gap-1.5 px-2" : "h-10 gap-2 px-3",
        )}
      >
        <span
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface text-base leading-none"
          aria-hidden
        >
          {country.flag}
        </span>
        <span
          data-garhy-market-value
          className="inline-flex min-w-8 items-center justify-center rounded-full bg-brand/8 px-2 py-0.5 text-[10px] font-extrabold text-blue-800 dark:text-blue-200"
          dir="ltr"
        >
          {country.symbol}
        </span>
        <ChevronDown
          className={cn("h-3.5 w-3.5 transition-transform", open && "rotate-180")}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open ? (
          <>
            <motion.button
              type="button"
              aria-label={copy.close}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[90] bg-black/35 sm:hidden"
            />

            <motion.div
              data-garhy-market-selector
              data-market-count={COUNTRIES.length}
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="fixed inset-x-0 bottom-0 z-[100] max-h-[78vh] overflow-hidden rounded-t-2xl bg-white text-neutral-950 shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:end-0 sm:top-full sm:z-[70] sm:mt-2 sm:w-[25rem] sm:rounded-2xl sm:border sm:border-hairline"
              role="dialog"
              aria-modal="true"
              aria-labelledby="garhy-market-selector-title"
            >
              <div
                className="mx-auto mt-2 h-1 w-10 rounded-full bg-neutral-300 sm:hidden"
                aria-hidden
              />
              <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3.5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-blue-50 text-[#1769e0]">
                  <Globe2 className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p id="garhy-market-selector-title" className="text-sm font-black">
                    {copy.title}
                  </p>
                  <p className="mt-0.5 text-[10px] text-neutral-500">{copy.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={copy.close}
                  className="grid h-9 w-9 place-items-center rounded-full bg-neutral-100 text-neutral-700"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>

              <ul className="max-h-[55vh] overflow-y-auto" data-garhy-market-list>
                {COUNTRIES.map((candidate) => {
                  const active = candidate.code === country.code;
                  return (
                    <li key={candidate.code} data-market-code={candidate.code}>
                      <button
                        type="button"
                        onClick={() => {
                          setCountry(candidate.code);
                          setOpen(false);
                        }}
                        className="flex min-h-14 w-full items-center gap-3 border-b border-neutral-100 px-4 text-start transition-colors active:bg-neutral-50"
                        aria-current={active ? "true" : undefined}
                      >
                        <span
                          className={cn(
                            "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                            active
                              ? "border-[#1769e0] bg-[#1769e0] text-white"
                              : "border-neutral-400",
                          )}
                          aria-hidden
                        >
                          {active ? <Check className="h-3 w-3" /> : null}
                        </span>
                        <span className="text-xl leading-none" aria-hidden>
                          {candidate.flag}
                        </span>
                        <span className="min-w-0 flex-1 text-[13px] font-semibold">
                          {arabic ? candidate.nameAr : candidate.name}
                        </span>
                        <span className="text-[11px] font-bold text-neutral-500" dir="ltr">
                          {candidate.currency}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>

              <div className="border-t border-neutral-100 bg-neutral-50 px-4 py-2.5 text-[9px] text-neutral-500 sm:text-[10px]">
                <div className="flex items-center gap-2">
                  {fxStatus === "loading" ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#1769e0]" aria-hidden />
                  ) : (
                    <CircleDollarSign className="h-3.5 w-3.5 text-[#1769e0]" aria-hidden />
                  )}
                  <span>
                    {fxStatus === "loading"
                      ? copy.refreshing
                      : fxStatus === "unavailable"
                        ? copy.unavailable
                        : `${copy.currentCurrency}: ${displayCurrencyCode || country.currency}`}
                  </span>
                </div>
                <div className="mt-1 hidden sm:block">
                  <p>{copy.disclaimer}</p>
                  <a
                    href="https://www.exchangerate-api.com"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-1 inline-flex font-semibold underline underline-offset-2"
                  >
                    {copy.fxData}
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
