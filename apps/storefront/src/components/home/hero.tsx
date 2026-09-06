import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import {
  Grid3X3,
  MonitorSmartphone,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
} from "lucide-react";

import { useLanguage } from "@/hooks/use-language";
import type { PublishedVisualValue } from "@/lib/commerce/store-presentation.server";

const QUICK_LINKS = [
  { ar: "الجوالات", en: "Mobiles", Icon: Smartphone },
  { ar: "الإلكترونيات", en: "Electronics", Icon: MonitorSmartphone },
  { ar: "الأزياء", en: "Fashion", Icon: Shirt },
  { ar: "كل الأقسام", en: "All categories", Icon: Grid3X3 },
] as const;

export function Hero({ visual = {} }: { visual?: PublishedVisualValue }) {
  const { locale } = useLanguage();
  const arabic = locale.startsWith("ar");
  const reducedMotion = useReducedMotion();
  const customBackground = Boolean(visual.imageUrl || visual.backgroundColor);

  return (
    <section
      className="gt-desktop-masthead mx-auto max-w-7xl px-4 pb-4 pt-5 sm:px-6 lg:px-8"
      data-brand-hero
    >
      <div className="grid gap-3 lg:grid-cols-[minmax(0,1.75fr)_minmax(280px,.75fr)]">
        <div
          className="gt-surface-aurora relative min-h-[350px] overflow-hidden rounded-[28px] p-7 text-white shadow-[0_26px_70px_-42px_rgba(23,105,224,.9)] lg:p-9"
          style={
            customBackground
              ? {
                  backgroundColor: visual.backgroundColor || undefined,
                  backgroundImage: visual.imageUrl
                    ? `url(${JSON.stringify(visual.imageUrl)})`
                    : undefined,
                  backgroundSize: visual.fit || "cover",
                  backgroundPosition: visual.position || "center",
                  backgroundRepeat: "no-repeat",
                }
              : undefined
          }
        >
          {customBackground && visual.overlayColor && (visual.overlayOpacity ?? 0) > 0 ? (
            <span
              className="pointer-events-none absolute inset-0"
              aria-hidden
              style={{ backgroundColor: visual.overlayColor, opacity: visual.overlayOpacity }}
            />
          ) : null}
          <span
            className="pointer-events-none absolute -end-20 -top-28 h-80 w-80 rounded-full bg-cyan-300/18 blur-3xl"
            aria-hidden
          />
          <span
            className="pointer-events-none absolute -bottom-28 -start-16 h-72 w-72 rounded-full bg-white/8 blur-3xl"
            aria-hidden
          />

          <div className="relative z-10 grid min-h-[300px] items-center gap-8 lg:grid-cols-[1fr_300px]">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-black tracking-[.12em] text-white/80 backdrop-blur-sm">
                <Sparkles className="h-3.5 w-3.5" aria-hidden />
                GARHY TECH · GToneMARKET
              </span>

              <h1 className="mt-5 max-w-2xl text-4xl font-black leading-[1.08] tracking-[-.04em] sm:text-5xl lg:text-[54px]">
                {arabic
                  ? "متجر أسرع. أقسام أوضح. تسوق أبسط."
                  : "A faster store. Clearer categories. Simpler shopping."}
              </h1>
              <p className="mt-4 max-w-xl text-sm font-medium leading-7 text-white/72 sm:text-base">
                {arabic
                  ? "واجهة GARHY TECH للتصفح والشراء والوصول إلى حسابك وخدمات المتجر من مكان واحد."
                  : "GARHY TECH brings browsing, shopping, account access and store services into one marketplace."}
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <Link
                  to="/catalog"
                  className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-black text-[#0d2d68] shadow-[0_10px_24px_-16px_rgba(0,0,0,.7)] transition-transform hover:-translate-y-0.5 active:translate-y-0"
                >
                  <ShoppingBag className="h-4 w-4" aria-hidden />
                  {arabic ? "ابدأ التسوق" : "Start shopping"}
                </Link>
              </div>

              <div className="mt-7 grid max-w-2xl grid-cols-2 gap-2 sm:grid-cols-4">
                {QUICK_LINKS.map(({ ar, en, Icon }) => (
                  <Link
                    key={en}
                    to="/catalog"
                    data-arrowless-card
                    className="group flex min-h-16 items-center gap-3 rounded-2xl border border-white/12 bg-white/8 px-3 backdrop-blur-sm transition-colors hover:bg-white/14"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-white">
                      <Icon className="h-4.5 w-4.5" aria-hidden />
                    </span>
                    <span className="text-xs font-extrabold text-white/90">{arabic ? ar : en}</span>
                  </Link>
                ))}
              </div>
            </div>

            <motion.div
              aria-hidden
              animate={reducedMotion ? undefined : { y: [0, -7, 0], rotate: [0, 1.2, 0] }}
              transition={
                reducedMotion ? undefined : { duration: 6.2, repeat: Infinity, ease: "easeInOut" }
              }
              className="relative mx-auto grid h-[280px] w-[280px] place-items-center"
            >
              <span className="absolute inset-5 rounded-[32px] border border-white/15 bg-white/8 shadow-[inset_0_1px_0_rgba(255,255,255,.2)] backdrop-blur-md" />
              <img
                src="/assets/garhy-primary-brand.webp"
                alt=""
                width={256}
                height={256}
                loading="lazy"
                fetchPriority="auto"
                decoding="async"
                data-primary-brand-image
                className="relative z-10 h-[230px] w-[230px] rounded-[28px] object-contain shadow-[0_22px_60px_-28px_rgba(0,0,0,.8)]"
              />
            </motion.div>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
          <Link
            to="/catalog"
            data-arrowless-card
            data-brand-side-card
            className="group relative min-h-[168px] overflow-hidden rounded-[26px] border border-border bg-card p-5 text-card-foreground shadow-[0_18px_45px_-38px_rgba(23,105,224,.8)]"
          >
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#1769e0] text-white shadow-sm">
              <Grid3X3 className="h-5 w-5" aria-hidden />
            </span>
            <strong className="mt-5 block text-xl font-black text-card-foreground">
              {arabic ? "كل الأقسام في مكان واحد" : "Every category in one place"}
            </strong>
            <span className="mt-2 flex items-center text-xs font-bold text-[#1769e0]">
              {arabic ? "استكشف الأقسام" : "Explore categories"}
            </span>
          </Link>

          <Link
            to="/auth"
            data-arrowless-card
            data-brand-side-card
            className="group relative min-h-[168px] overflow-hidden rounded-[26px] border border-border bg-card p-5 text-card-foreground shadow-[0_18px_45px_-38px_rgba(199,53,123,.5)]"
          >
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#c7357b] text-white shadow-sm">
              <Store className="h-5 w-5" aria-hidden />
            </span>
            <strong className="mt-5 block text-xl font-black text-card-foreground">
              {arabic ? "حسابك وطلباتك" : "Your account and orders"}
            </strong>
          </Link>
        </div>
      </div>
    </section>
  );
}
