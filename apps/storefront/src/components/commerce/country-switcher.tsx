"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CircleDollarSign, Globe2, RefreshCw, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { COUNTRIES, MARKET_GROUPS, type Country } from "@/lib/commerce/markets";
import { cn } from "@/lib/utils";

function marketSelectorCopy(locale: string) {
  const arabic = locale.toLowerCase().startsWith("ar");
  return arabic
    ? {
        label: "اختر الدولة وعملة عرض الأسعار",
        title: "اختر دولتك",
        subtitle: "اختر السوق لتحديث اللغة والعملة والأسعار المعروضة",
        count: `${COUNTRIES.length} دولة متاحة`,
        close: "إغلاق",
        currentCurrency: "عملة العرض",
        refreshing: "جارٍ تحديث سعر الصرف...",
        unavailable: "تعذر تحديث سعر الصرف مؤقتًا",
        disclaimer:
          "تحويل السعر للعرض فقط، وتظل التسوية النهائية وفق عملة متجر WooCommerce حتى تفعيل multi-currency settlement.",
        fxData: "ExchangeRate-API",
        gulf: "دول الخليج",
        mena: "الشرق الأوسط وشمال أفريقيا",
        europe: "أوروبا",
        asia: "آسيا",
      }
    : {
        label: "Choose country and display currency",
        title: "Choose your country",
        subtitle: "Select a market to update language, currency and displayed prices",
        count: `${COUNTRIES.length} countries available`,
        close: "Close",
        currentCurrency: "Display currency",
        refreshing: "Refreshing exchange rate...",
        unavailable: "Exchange rate is temporarily unavailable",
        disclaimer:
          "Price conversion is for display only; final settlement remains in the WooCommerce store currency until multi-currency settlement is enabled.",
        fxData: "ExchangeRate-API",
        gulf: "Gulf",
        mena: "Middle East & North Africa",
        europe: "Europe",
        asia: "Asia",
      };
}

function sortMarketCountries(
  countries: Country[],
  collator: Intl.Collator,
  displayNames: Intl.DisplayNames | null,
) {
  return [...countries].sort((left, right) => {
    const leftName = displayNames?.of(left.code) || left.name;
    const rightName = displayNames?.of(right.code) || right.name;
    return collator.compare(leftName, rightName);
  });
}

export function CountrySwitcher({ compact = false }: { compact?: boolean }) {
  const { country, setCountry, displayCurrencyCode, fxStatus } = useCountry();
  const { locale } = useLanguage();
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

  const displayNames = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale], { type: "region" });
    } catch {
      return null;
    }
  }, [locale]);

  const collator = useMemo(() => {
    try {
      return new Intl.Collator(locale, { sensitivity: "base", usage: "sort" });
    } catch {
      return new Intl.Collator("en", { sensitivity: "base", usage: "sort" });
    }
  }, [locale]);

  const sections = useMemo(
    () =>
      MARKET_GROUPS.map((group) => ({
        ...group,
        countries: sortMarketCountries(
          COUNTRIES.filter((candidate) => candidate.group === group.id),
          collator,
          displayNames,
        ),
      })).filter((group) => group.countries.length > 0),
    [collator, displayNames],
  );

  const currentName = displayNames?.of(country.code) || country.name;
  const groupLabel = (id: string, fallback: string) => {
    if (id === "gulf") return copy.gulf;
    if (id === "mena") return copy.mena;
    if (id === "europe") return copy.europe;
    if (id === "asia") return copy.asia;
    return fallback;
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={copy.label}
        className={cn(
          "group inline-flex items-center rounded-full border border-hairline bg-background/95 font-semibold shadow-sm backdrop-blur transition-all hover:-translate-y-px hover:border-gold/45 hover:bg-surface hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/35",
          compact ? "h-9 gap-1.5 px-2" : "h-10 gap-2 px-3",
        )}
      >
        <span
          className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-surface text-base leading-none shadow-inner"
          aria-hidden
        >
          {country.flag}
        </span>
        {!compact && <span className="max-w-28 truncate text-xs">{currentName}</span>}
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
          <>
            <motion.button
              type="button"
              aria-label={copy.close}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-[2px] sm:hidden"
            />

            <motion.div
              data-garhy-market-selector
              data-market-count={COUNTRIES.length}
              initial={{ opacity: 0, y: 12, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.99 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="fixed inset-x-2 bottom-2 top-2 z-[100] flex flex-col overflow-hidden rounded-[1.75rem] border border-hairline bg-background shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:end-0 sm:top-full sm:z-[70] sm:mt-2 sm:h-auto sm:max-h-[min(76vh,40rem)] sm:w-[25rem] sm:rounded-2xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="garhy-market-selector-title"
            >
              <div className="flex shrink-0 items-center gap-3 border-b border-hairline bg-background px-4 py-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                  <Globe2 className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p id="garhy-market-selector-title" className="text-sm font-extrabold">
                      {copy.title}
                    </p>
                    <span className="rounded-full bg-gold/10 px-2 py-0.5 text-[9px] font-extrabold text-gold">
                      {copy.count}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                    {copy.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={copy.close}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-hairline bg-surface text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>

              <div
                className="min-h-0 flex-1 touch-pan-y overflow-y-scroll overscroll-contain px-2 pb-3"
                style={{ WebkitOverflowScrolling: "touch" }}
                data-garhy-market-list
              >
                {sections.map((group) => (
                  <section key={group.id} aria-label={groupLabel(group.id, group.name)}>
                    <div className="sticky top-0 z-10 flex items-center justify-between bg-background/95 px-2 pb-1.5 pt-3 backdrop-blur">
                      <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground">
                        {groupLabel(group.id, group.name)}
                      </p>
                      <span className="text-[9px] font-bold tabular-nums text-muted-foreground/75">
                        {group.countries.length}
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {group.countries.map((candidate) => {
                        const active = candidate.code === country.code;
                        const localizedName = displayNames?.of(candidate.code) || candidate.name;
                        return (
                          <li key={candidate.code} data-market-code={candidate.code}>
                            <button
                              type="button"
                              onClick={() => {
                                setCountry(candidate.code);
                                setOpen(false);
                              }}
                              className={cn(
                                "flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-start transition-colors hover:border-hairline hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50",
                                active && "border-brand/20 bg-brand-soft/70",
                              )}
                              aria-current={active ? "true" : undefined}
                            >
                              <span
                                className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-hairline bg-surface text-xl leading-none shadow-sm"
                                aria-hidden
                              >
                                {candidate.flag}
                              </span>
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-extrabold">
                                  {localizedName}
                                </span>
                                <span className="mt-0.5 block text-[10px] text-muted-foreground">
                                  {candidate.currency} · {candidate.symbol}
                                </span>
                              </span>
                              <span className="grid h-6 w-6 shrink-0 place-items-center">
                                {active ? (
                                  <Check className="h-4 w-4 text-brand" aria-hidden />
                                ) : null}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                ))}
              </div>

              <div className="shrink-0 border-t border-hairline bg-surface/65 px-4 py-2.5 text-[10px] text-muted-foreground">
                <div className="flex items-center gap-2">
                  {fxStatus === "loading" ? (
                    <RefreshCw className="h-3.5 w-3.5 animate-spin text-brand" aria-hidden />
                  ) : (
                    <CircleDollarSign className="h-3.5 w-3.5 text-brand" aria-hidden />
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
                    className="mt-1 inline-flex font-semibold text-foreground/70 underline decoration-hairline underline-offset-2 hover:text-foreground"
                  >
                    {copy.fxData}
                  </a>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
