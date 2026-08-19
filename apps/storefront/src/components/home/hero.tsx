import { Link } from "@tanstack/react-router";
import { ArrowRight, Banknote, Globe2, Sparkles } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";

const HERO_CATEGORY_KEYS = ["phones", "fashion", "home", "apparelManufacturing"] as const;

export function Hero() {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);

  return (
    <section className="mx-auto max-w-7xl px-4 pb-8 pt-5 sm:px-6 sm:pb-10 sm:pt-7 lg:px-8">
      <div className="relative overflow-hidden rounded-[28px] border border-amber-300/20 bg-neutral-950 text-white shadow-2xl shadow-black/20">
        <div
          className="pointer-events-none absolute inset-0 opacity-90"
          aria-hidden
          style={{
            background:
              "radial-gradient(circle at 12% 0%, rgba(245, 196, 81, .22), transparent 34%), radial-gradient(circle at 92% 18%, rgba(59,130,246,.13), transparent 30%), linear-gradient(135deg, transparent 20%, rgba(255,255,255,.025) 50%, transparent 80%)",
          }}
        />

        <div className="relative grid gap-10 px-5 py-10 sm:px-8 sm:py-14 lg:grid-cols-[1.08fr_.92fr] lg:items-center lg:px-12 lg:py-16">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-amber-300/25 bg-amber-300/10 px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-amber-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              {copy.hero.eyebrow}
            </div>

            <h1 className="max-w-2xl text-4xl font-black leading-[1.03] tracking-[-0.045em] text-white sm:text-5xl lg:text-6xl">
              {copy.hero.title} <span className="text-amber-300">{copy.hero.accent}</span>
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-7 text-white/70 sm:text-base">
              {copy.hero.subtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <Link
                to="/catalog"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-amber-300 px-6 text-sm font-extrabold text-neutral-950 transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
              >
                {copy.hero.primary}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden />
              </Link>
              <Link
                to="/catalog"
                className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white/15 bg-white/[0.06] px-6 text-sm font-bold text-white transition-colors hover:bg-white/[0.10] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/30"
              >
                {copy.hero.secondary}
              </Link>
            </div>

            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-3 text-xs font-semibold text-white/70">
              <span className="inline-flex items-center gap-2">
                <Globe2 className="h-4 w-4 text-amber-300" aria-hidden />
                {copy.hero.shipping}
              </span>
              <span className="inline-flex items-center gap-2">
                <Banknote className="h-4 w-4 text-amber-300" aria-hidden />
                {copy.hero.payment}
              </span>
            </div>
          </div>

          <div className="mx-auto w-full max-w-md lg:max-w-none">
            <div className="rounded-[24px] border border-white/10 bg-white/[0.045] p-4 shadow-2xl shadow-black/30 backdrop-blur-sm sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-amber-300">
                    {copy.universe.eyebrow}
                  </p>
                  <p className="mt-1 text-sm font-semibold text-white/80">
                    {copy.universe.title}
                  </p>
                </div>
                <span className="rounded-full border border-white/10 px-2.5 py-1 text-[10px] font-bold text-white/50">
                  GARHY TECH
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {HERO_CATEGORY_KEYS.map((key, index) => (
                  <div
                    key={key}
                    className="relative overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/80 p-4"
                  >
                    <span className="text-[9px] font-black tabular-nums tracking-[0.16em] text-white/35">
                      0{index + 1}
                    </span>
                    <p className="mt-8 min-h-10 text-xs font-extrabold leading-5 text-white/80">
                      {copy.universe.labels[key]}
                    </p>
                    <span className="absolute -bottom-8 -end-8 h-20 w-20 rounded-full border border-amber-300/10 bg-amber-300/[0.04]" />
                  </div>
                ))}
              </div>

              <p className="mt-4 text-[10px] leading-5 text-white/40">{copy.universe.subtitle}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
