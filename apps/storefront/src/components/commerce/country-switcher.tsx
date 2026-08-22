"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CircleDollarSign, Globe2, RefreshCw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { COUNTRIES } from "@/lib/commerce/markets";
import { cn } from "@/lib/utils";

function marketSelectorCopy(locale: string) {
  const arabic = locale.toLowerCase().startsWith("ar");
  return arabic
    ? {
        label: "اختيار سوق GARHY TECH",
        title: "اختر السوق",
        subtitle: "اختر دولتك لتحديث العملة وتجربة التسوق",
        available: `${COUNTRIES.length} أسواق متاحة`,
        close: "إغلاق",
        selected: "السوق الحالي",
        currentCurrency: "عملة العرض",
        refreshing: "جارٍ تحديث سعر الصرف...",
        unavailable: "تعذر تحديث سعر الصرف مؤقتًا",
        disclaimer:
          "تحويل السعر للعرض فقط، وتظل التسوية النهائية وفق عملة متجر WooCommerce حتى تفعيل multi-currency settlement.",
        fxData: "ExchangeRate-API",
      }
    : {
        label: "Choose GARHY TECH market",
        title: "Choose market",
        subtitle: "Select your country to update currency and shopping experience",
        available: `${COUNTRIES.length} markets available`,
        close: "Close",
        selected: "Current market",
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
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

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

  const chooseMarket = (code: string) => {
    setCountry(code);
    setOpen(false);
  };

  const renderMarkets = (mobile: boolean) => (
    <ul
      className={cn(
        mobile
          ? "grid min-h-0 flex-1 grid-cols-2 gap-2 overflow-y-auto overscroll-contain px-3 py-3"
          : "max-h-[55vh] overflow-y-auto",
      )}
      data-garhy-market-list
      data-market-layout={mobile ? "mobile-grid" : "desktop-list"}
    >
      {COUNTRIES.map((candidate) => {
        const active = candidate.code === country.code;
        return (
          <li key={candidate.code} data-market-code={candidate.code}>
            <button
              type="button"
              onClick={() => chooseMarket(candidate.code)}
              className={cn(
                "relative w-full text-start transition-[border-color,background-color,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30",
                mobile
                  ? "flex min-h-[86px] flex-col justify-between rounded-2xl border p-3 active:scale-[.985]"
                  : "flex min-h-14 items-center gap-3 border-b border-neutral-100 px-4 hover:bg-blue-50/45 active:bg-neutral-50",
                mobile &&
                  (active
                    ? "border-[#1769e0] bg-blue-50 shadow-[0_10px_24px_-20px_rgba(23,105,224,.9)]"
                    : "border-neutral-200 bg-white"),
              )}
              aria-current={active ? "true" : undefined}
              aria-label={`${arabic ? candidate.nameAr : candidate.name}, ${candidate.currency}${active ? `, ${copy.selected}` : ""}`}
            >
              {mobile ? (
                <>
                  <div className="flex w-full items-start justify-between gap-2">
                    <span
                      className="grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-neutral-100 bg-white text-[22px] shadow-sm"
                      aria-hidden
                    >
                      {candidate.flag}
                    </span>
                    <span
                      className={cn(
                        "grid h-6 w-6 shrink-0 place-items-center rounded-full border",
                        active
                          ? "border-[#1769e0] bg-[#1769e0] text-white"
                          : "border-neutral-300 bg-white text-transparent",
                      )}
                      aria-hidden
                    >
                      <Check className="h-3.5 w-3.5" />
                    </span>
                  </div>
                  <div className="mt-2 min-w-0">
                    <span className="block text-[12px] font-black leading-5 text-neutral-950">
                      {arabic ? candidate.nameAr : candidate.name}
                    </span>
                    <span
                      className="mt-0.5 block text-[10px] font-bold tracking-[0.08em] text-neutral-500"
                      dir="ltr"
                    >
                      {candidate.code} · {candidate.currency}
                    </span>
                  </div>
                </>
              ) : (
                <>
                  <span
                    className={cn(
                      "grid h-5 w-5 shrink-0 place-items-center rounded-full border",
                      active
                        ? "border-[#1769e0] bg-[#1769e0] text-white"
                        : "border-neutral-300 text-transparent",
                    )}
                    aria-hidden
                  >
                    <Check className="h-3 w-3" />
                  </span>
                  <span className="text-xl leading-none" aria-hidden>
                    {candidate.flag}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13px] font-bold">
                      {arabic ? candidate.nameAr : candidate.name}
                    </span>
                    <span
                      className="block text-[9px] font-semibold tracking-[0.08em] text-neutral-400"
                      dir="ltr"
                    >
                      {candidate.code}
                    </span>
                  </span>
                  <span
                    className="rounded-full bg-neutral-100 px-2 py-1 text-[10px] font-extrabold text-neutral-600"
                    dir="ltr"
                  >
                    {candidate.currency}
                  </span>
                </>
              )}
            </button>
          </li>
        );
      })}
    </ul>
  );

  const currencyStatus = (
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
  );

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
          "group inline-flex items-center rounded-full border border-neutral-200 bg-white font-semibold shadow-[0_8px_20px_-18px_rgba(15,23,42,.75)] transition-all hover:-translate-y-px hover:border-[#1769e0]/35 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/25",
          compact ? "h-9 min-w-0 gap-1.5 px-2" : "h-10 gap-2 px-3",
        )}
      >
        <span
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-neutral-50 text-base leading-none"
          aria-hidden
        >
          {country.flag}
        </span>
        <span className="text-[10px] font-black text-neutral-800 sm:hidden" dir="ltr">
          {country.code}
        </span>
        <span className="hidden max-w-24 truncate text-[11px] font-bold text-neutral-800 sm:inline">
          {arabic ? country.nameAr : country.name}
        </span>
        <span
          data-garhy-market-value
          className="hidden rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-extrabold text-[#1769e0] min-[350px]:inline-flex"
          dir="ltr"
        >
          {country.currency}
        </span>
        <ChevronDown
          className={cn(
            "h-3.5 w-3.5 shrink-0 text-neutral-500 transition-transform",
            open && "rotate-180",
          )}
          aria-hidden
        />
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            data-garhy-market-selector-desktop
            data-market-count={COUNTRIES.length}
            initial={{ opacity: 0, y: 10, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.99 }}
            transition={{ duration: 0.16, ease: "easeOut" }}
            className="absolute end-0 top-full z-[80] mt-2 hidden w-[25rem] overflow-hidden rounded-3xl border border-neutral-200 bg-white text-neutral-950 shadow-[0_24px_60px_-26px_rgba(15,23,42,.45)] sm:block"
            role="dialog"
            aria-labelledby="garhy-market-selector-title-desktop"
          >
            <div className="flex items-center gap-3 border-b border-neutral-100 px-4 py-3.5">
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-50 text-[#1769e0]">
                <Globe2 className="h-4 w-4" aria-hidden />
              </span>
              <div className="min-w-0 flex-1">
                <p id="garhy-market-selector-title-desktop" className="text-sm font-black">
                  {copy.title}
                </p>
                <p className="mt-0.5 text-[10px] text-neutral-500">
                  {copy.subtitle} · {copy.available}
                </p>
              </div>
            </div>
            {renderMarkets(false)}
            <div className="border-t border-neutral-100 bg-neutral-50 px-4 py-2.5 text-[10px] text-neutral-500">
              {currencyStatus}
              <p className="mt-1">{copy.disclaimer}</p>
              <a
                href="https://www.exchangerate-api.com"
                target="_blank"
                rel="noreferrer noopener"
                className="mt-1 inline-flex font-semibold underline underline-offset-2"
              >
                {copy.fxData}
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {mounted
        ? createPortal(
            <AnimatePresence>
              {open ? (
                <motion.div
                  className="fixed inset-0 z-[250] sm:hidden"
                  data-garhy-market-mobile-shell
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.14 }}
                >
                  <button
                    type="button"
                    aria-label={copy.close}
                    onClick={() => setOpen(false)}
                    className="absolute inset-0 bg-[#061426]/55 backdrop-blur-[2px]"
                  />
                  <motion.section
                    data-garhy-market-selector
                    data-market-count={COUNTRIES.length}
                    initial={{ y: "100%" }}
                    animate={{ y: 0 }}
                    exit={{ y: "100%" }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col overflow-hidden rounded-t-[30px] border-t border-white/70 bg-[#f8fafc] text-neutral-950 shadow-[0_-24px_70px_-30px_rgba(2,12,27,.75)]"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="garhy-market-selector-title-mobile"
                  >
                    <div
                      className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-neutral-300"
                      aria-hidden
                    />
                    <div className="flex items-center gap-3 px-4 pb-3 pt-3">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-blue-50 to-white text-[#1769e0] shadow-sm ring-1 ring-blue-100">
                        <Globe2 className="h-5 w-5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p
                          id="garhy-market-selector-title-mobile"
                          className="text-[15px] font-black"
                        >
                          {copy.title}
                        </p>
                        <p className="mt-0.5 text-[10px] leading-4 text-neutral-500">
                          {copy.subtitle}
                        </p>
                        <span className="mt-1 inline-flex rounded-full bg-blue-50 px-2 py-0.5 text-[9px] font-extrabold text-[#1769e0]">
                          {copy.available}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setOpen(false)}
                        aria-label={copy.close}
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white text-neutral-700 shadow-sm ring-1 ring-neutral-200"
                      >
                        <X className="h-4 w-4" aria-hidden />
                      </button>
                    </div>

                    {renderMarkets(true)}

                    <div className="border-t border-neutral-200/80 bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-2.5 text-[10px] font-medium text-neutral-500">
                      {currencyStatus}
                    </div>
                  </motion.section>
                </motion.div>
              ) : null}
            </AnimatePresence>,
            document.body,
          )
        : null}
    </div>
  );
}
