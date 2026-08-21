"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, CircleDollarSign, Globe2, RefreshCw, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useCountry } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { MARKET_GROUPS } from "@/lib/commerce/markets";
import { cn } from "@/lib/utils";

type SelectorUi = {
  label: string;
  title: string;
  subtitle: string;
  loadingFx: string;
  conversion: string;
  unavailable: string;
  displayCurrency: string;
  disclaimer: string;
  fxData: string;
  groups: Record<string, string>;
};

function selectorUi(locale: string): SelectorUi {
  const value = locale.toLowerCase();
  if (value.startsWith("ar")) {
    return {
      label: "اختر الدولة وعملة عرض الأسعار",
      title: "الدولة وعملة عرض الأسعار",
      subtitle: "غيّر السوق لتحديث العملة واللغة والأسعار المعروضة تلقائيًا",
      loadingFx: "جارٍ تحديث أسعار الصرف...",
      conversion: "تحويل تلقائي {from} ← {to}",
      unavailable: "تعذر تحديث سعر الصرف؛ تُعرض عملة المتجر الأصلية بأمان.",
      displayCurrency: "عملة العرض الحالية: {currency}",
      disclaimer:
        "التحويل مخصص لعرض السعر. تظل عملة التحصيل النهائية وفق إعداد WooCommerce حتى تفعيل التسوية متعددة العملات.",
      fxData: "بيانات الصرف: ExchangeRate-API",
      groups: {
        gulf: "دول الخليج",
        mena: "الشرق الأوسط وشمال أفريقيا",
        europe: "أوروبا",
        asia: "آسيا",
      },
    };
  }
  if (value.startsWith("de")) {
    return {
      label: "Land und Anzeigewährung wählen",
      title: "Land & Anzeigewährung",
      subtitle: "Markt wechseln, um Sprache, Währung und angezeigte Preise automatisch anzupassen",
      loadingFx: "Wechselkurse werden aktualisiert...",
      conversion: "Automatische Umrechnung {from} → {to}",
      unavailable:
        "Wechselkurs nicht verfügbar; die ursprüngliche Shop-Währung wird sicher angezeigt.",
      displayCurrency: "Aktuelle Anzeigewährung: {currency}",
      disclaimer:
        "Die Umrechnung dient der Preisanzeige. Die endgültige Abrechnung bleibt in der WooCommerce-Shop-Währung, bis Multi-Currency-Abrechnung aktiviert ist.",
      fxData: "Wechselkursdaten: ExchangeRate-API",
      groups: {
        gulf: "Golfstaaten",
        mena: "Nahost & Nordafrika",
        europe: "Europa",
        asia: "Asien",
      },
    };
  }
  if (value.startsWith("fr")) {
    return {
      label: "Choisir le pays et la devise d'affichage",
      title: "Pays & devise d'affichage",
      subtitle: "Changez de marché pour adapter automatiquement langue, devise et prix affichés",
      loadingFx: "Mise à jour des taux de change...",
      conversion: "Conversion automatique {from} → {to}",
      unavailable:
        "Taux indisponible : la devise d'origine de la boutique est affichée en toute sécurité.",
      displayCurrency: "Devise affichée : {currency}",
      disclaimer:
        "La conversion concerne l'affichage. Le règlement final reste dans la devise WooCommerce jusqu'à activation du multi-devise.",
      fxData: "Données de change : ExchangeRate-API",
      groups: {
        gulf: "Golfe",
        mena: "Moyen-Orient & Afrique du Nord",
        europe: "Europe",
        asia: "Asie",
      },
    };
  }
  if (value.startsWith("it")) {
    return {
      label: "Scegli paese e valuta di visualizzazione",
      title: "Paese & valuta",
      subtitle:
        "Cambia mercato per aggiornare automaticamente lingua, valuta e prezzi visualizzati",
      loadingFx: "Aggiornamento dei tassi di cambio...",
      conversion: "Conversione automatica {from} → {to}",
      unavailable:
        "Tasso non disponibile: viene mostrata in sicurezza la valuta originale del negozio.",
      displayCurrency: "Valuta visualizzata: {currency}",
      disclaimer:
        "La conversione è solo per la visualizzazione. Il regolamento finale resta nella valuta WooCommerce finché non viene attivato il multi-valuta.",
      fxData: "Dati cambio: ExchangeRate-API",
      groups: {
        gulf: "Golfo",
        mena: "Medio Oriente & Nord Africa",
        europe: "Europa",
        asia: "Asia",
      },
    };
  }
  if (value.startsWith("zh")) {
    return {
      label: "选择国家和显示货币",
      title: "国家与显示货币",
      subtitle: "切换市场后自动更新界面语言、货币和显示价格",
      loadingFx: "正在更新汇率...",
      conversion: "自动换算 {from} → {to}",
      unavailable: "暂时无法更新汇率，将安全显示商城原始货币。",
      displayCurrency: "当前显示货币：{currency}",
      disclaimer: "换算仅用于价格展示。启用多币种结算前，最终结算仍使用 WooCommerce 商城货币。",
      fxData: "汇率数据：ExchangeRate-API",
      groups: { gulf: "海湾国家", mena: "中东与北非", europe: "欧洲", asia: "亚洲" },
    };
  }
  if (value.startsWith("ja")) {
    return {
      label: "国と表示通貨を選択",
      title: "国・表示通貨",
      subtitle: "市場を変更すると、言語・通貨・表示価格が自動で切り替わります",
      loadingFx: "為替レートを更新しています...",
      conversion: "自動換算 {from} → {to}",
      unavailable: "為替レートを取得できないため、元のショップ通貨を安全に表示します。",
      displayCurrency: "現在の表示通貨: {currency}",
      disclaimer:
        "換算は価格表示用です。複数通貨決済が有効になるまでは、最終決済は WooCommerce のショップ通貨です。",
      fxData: "為替データ: ExchangeRate-API",
      groups: {
        gulf: "湾岸諸国",
        mena: "中東・北アフリカ",
        europe: "ヨーロッパ",
        asia: "アジア",
      },
    };
  }
  if (value.startsWith("ms")) {
    return {
      label: "Pilih negara dan mata wang paparan",
      title: "Negara & mata wang",
      subtitle:
        "Tukar pasaran untuk mengemas kini bahasa, mata wang dan harga paparan secara automatik",
      loadingFx: "Mengemas kini kadar pertukaran...",
      conversion: "Penukaran automatik {from} → {to}",
      unavailable:
        "Kadar pertukaran tidak tersedia; mata wang asal kedai dipaparkan dengan selamat.",
      displayCurrency: "Mata wang paparan semasa: {currency}",
      disclaimer:
        "Penukaran adalah untuk paparan harga. Penyelesaian akhir kekal dalam mata wang WooCommerce sehingga multi-mata-wang diaktifkan.",
      fxData: "Data FX: ExchangeRate-API",
      groups: {
        gulf: "Negara Teluk",
        mena: "Timur Tengah & Afrika Utara",
        europe: "Eropah",
        asia: "Asia",
      },
    };
  }
  return {
    label: "Choose country and display currency",
    title: "Country & display currency",
    subtitle: "Change market to update language, currency and displayed prices automatically",
    loadingFx: "Refreshing exchange rates...",
    conversion: "Automatic {from} → {to} conversion",
    unavailable: "Exchange rate unavailable; original store currency is shown safely.",
    displayCurrency: "Current display currency: {currency}",
    disclaimer:
      "Conversion is for price display. Final settlement remains in the WooCommerce store currency until multi-currency settlement is enabled.",
    fxData: "FX data: ExchangeRate-API",
    groups: {
      gulf: "Gulf",
      mena: "Middle East & North Africa",
      europe: "Europe",
      asia: "Asia",
    },
  };
}

function replaceTokens(template: string, values: Record<string, string>): string {
  return Object.entries(values).reduce(
    (result, [key, value]) => result.replaceAll(`{${key}}`, value),
    template,
  );
}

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
  const { locale } = useLanguage();
  const ui = selectorUi(locale);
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

    const isMobile = window.matchMedia("(max-width: 639px)").matches;
    const previousOverflow = document.body.style.overflow;
    if (isMobile) document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      if (isMobile) document.body.style.overflow = previousOverflow;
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

  const countryName = displayNames?.of(country.code) || country.name;
  const rateUpdatedLabel = fxUpdatedAt
    ? new Intl.DateTimeFormat(locale, {
        month: "short",
        day: "numeric",
      }).format(new Date(fxUpdatedAt))
    : null;
  const closeLabel = locale.toLowerCase().startsWith("ar") ? "إغلاق" : "Close";

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ui.label}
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
        {!compact && <span className="max-w-28 truncate text-xs">{countryName}</span>}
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
              aria-label={closeLabel}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setOpen(false)}
              className="fixed inset-0 z-[90] bg-black/55 backdrop-blur-[2px] sm:hidden"
            />

            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.985 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.99 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
              className="fixed inset-x-2 bottom-2 top-2 z-[100] flex flex-col overflow-hidden rounded-[1.75rem] border border-hairline bg-background shadow-2xl sm:absolute sm:inset-x-auto sm:bottom-auto sm:end-0 sm:top-full sm:z-[70] sm:mt-2 sm:max-h-[min(72vh,36rem)] sm:w-[24rem] sm:rounded-2xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="garhy-market-selector-title"
            >
              <div className="flex shrink-0 items-center gap-3 border-b border-hairline bg-background px-4 py-3.5">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand-soft text-brand">
                  <Globe2 className="h-4 w-4" aria-hidden />
                </span>
                <div className="min-w-0 flex-1">
                  <p id="garhy-market-selector-title" className="text-sm font-extrabold">
                    {ui.title}
                  </p>
                  <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
                    {ui.subtitle}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label={closeLabel}
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-hairline bg-surface text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                >
                  <X className="h-4 w-4" aria-hidden />
                </button>
              </div>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-2">
                {MARKET_GROUPS.map((group) => {
                  const groupCountries = countries
                    .filter((item) => item.group === group.id)
                    .sort((left, right) => {
                      const leftName = displayNames?.of(left.code) || left.name;
                      const rightName = displayNames?.of(right.code) || right.name;
                      return collator.compare(leftName, rightName);
                    });
                  if (groupCountries.length === 0) return null;

                  return (
                    <section key={group.id} aria-label={ui.groups[group.id] || group.name}>
                      <p className="sticky top-0 z-10 bg-background/95 px-2 pb-1.5 pt-3 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted-foreground backdrop-blur">
                        {ui.groups[group.id] || group.name}
                      </p>
                      <ul className="space-y-1">
                        {groupCountries.map((candidate) => {
                          const active = candidate.code === country.code;
                          const localizedName = displayNames?.of(candidate.code) || candidate.name;
                          return (
                            <li key={candidate.code}>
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
                  );
                })}
              </div>

              <div className="shrink-0 border-t border-hairline bg-surface/60 px-4 py-3 text-[10px] leading-5 text-muted-foreground">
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
                      ? ui.loadingFx
                      : isConverted && conversionRate
                        ? `${replaceTokens(ui.conversion, {
                            from: storeCurrencyCode,
                            to: displayCurrencyCode,
                          })}${rateUpdatedLabel ? ` · ${rateUpdatedLabel}` : ""}`
                        : fxStatus === "unavailable"
                          ? ui.unavailable
                          : replaceTokens(ui.displayCurrency, {
                              currency: displayCurrencyCode || country.currency,
                            })}
                  </span>
                </div>

                <div className="mt-1 hidden sm:block">
                  <p>{ui.disclaimer}</p>
                  <a
                    href="https://www.exchangerate-api.com"
                    target="_blank"
                    rel="noreferrer noopener"
                    className="mt-1 inline-flex font-semibold text-foreground/70 underline decoration-hairline underline-offset-2 hover:text-foreground"
                  >
                    {ui.fxData}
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
