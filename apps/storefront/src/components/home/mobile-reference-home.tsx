import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import {
  BadgePercent,
  GraduationCap,
  HeartPulse,
  Home,
  MonitorSmartphone,
  Shirt,
  Smartphone,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { MobileReferenceRail } from "@/components/commerce/mobile-reference-rail";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogProduct, HomePageData } from "@/lib/api/catalog.functions";

const QUICK_CATEGORIES: Array<{
  slug: string | null;
  ar: string;
  en: string;
  Icon: LucideIcon;
}> = [
  {
    slug: "mobiles-accessories",
    ar: "الجوالات والإكسسوارات",
    en: "Mobiles & accessories",
    Icon: Smartphone,
  },
  { slug: "electronics", ar: "الإلكترونيات", en: "Electronics", Icon: MonitorSmartphone },
  { slug: "beauty", ar: "الجمال", en: "Beauty", Icon: Sparkles },
  { slug: null, ar: "العروض", en: "Offers", Icon: BadgePercent },
  { slug: "women-fashion", ar: "أزياء النساء", en: "Women fashion", Icon: Shirt },
  { slug: "home-kitchen", ar: "البيت والمطبخ", en: "Home & kitchen", Icon: Home },
  { slug: null, ar: "مستلزمات المدرسة", en: "School essentials", Icon: GraduationCap },
  { slug: "personal-care", ar: "العناية والصحة", en: "Health & care", Icon: HeartPulse },
];

type DiscoveryTile = {
  key: string;
  titleAr: string;
  titleEn: string;
  hintAr: string;
  hintEn: string;
  products: CatalogProduct[];
  surface: string;
};

export function MobileReferenceHome({ data }: { data: HomePageData }) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const reducedMotion = useReducedMotion();
  const enter = reducedMotion
    ? undefined
    : {
        initial: { opacity: 0, y: 10 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, amount: 0.22 },
        transition: { duration: 0.34, ease: [0.22, 1, 0.36, 1] as const },
      };

  const discoveryTiles: DiscoveryTile[] = [
    {
      key: "new-arrivals",
      titleAr: "وصل حديثًا",
      titleEn: "New arrivals",
      hintAr: "اكتشف أحدث المنتجات المتاحة",
      hintEn: "Explore recently added products",
      products: data.newArrivals,
      surface: "from-[#e9f2ff] to-[#f7fbff]",
    },
    {
      key: "recommended",
      titleAr: "مختارات لك",
      titleEn: "Selected for you",
      hintAr: "تصفح ترشيحات الكتالوج الحالية",
      hintEn: "Browse current catalog recommendations",
      products: data.recommended,
      surface: "from-[#fff0f7] to-[#fff9fc]",
    },
    {
      key: "best-sellers",
      titleAr: "الأفضل مبيعًا",
      titleEn: "Best sellers",
      hintAr: "شاهد المنتجات المصنفة ضمن الأفضل مبيعًا",
      hintEn: "See products classified as best sellers",
      products: data.bestSellers,
      surface: "from-[#edf9ff] to-[#f9fdff]",
    },
  ].filter((tile) => tile.products.length > 0);

  return (
    <div className="bg-[#f4f6f9] pb-5 md:hidden" data-reference-mobile-home>
      <motion.section {...enter} className="bg-white px-3 pb-3 pt-2">
        <div className="relative isolate overflow-hidden rounded-[22px] border border-blue-100 bg-[linear-gradient(135deg,#fafdff_0%,#eaf3ff_48%,#f8fbff_100%)] px-4 py-5 shadow-[0_18px_45px_-35px_rgba(23,105,224,.75)]">
          <div
            className="pointer-events-none absolute -end-14 -top-20 h-44 w-44 rounded-full bg-[#1769e0]/10 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-16 -start-12 h-36 w-36 rounded-full bg-pink-300/10 blur-3xl"
            aria-hidden
          />

          <div className="relative z-10 grid min-h-[150px] grid-cols-[1fr_118px] items-center gap-3">
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full border border-blue-100 bg-white/90 px-2.5 py-1 text-[9px] font-black tracking-[.08em] text-[#1769e0] shadow-sm">
                <Sparkles className="h-3 w-3" aria-hidden />
                GARHY TECH · GT MARKETPLACE
              </span>
              <h1 className="mt-3 text-[21px] font-black leading-[1.28] text-neutral-950">
                {arabic
                  ? "تقنية تُلهم. تجربة تسوق أوضح."
                  : "Technology that inspires. Shopping made clearer."}
              </h1>
              <p className="mt-2 max-w-[210px] text-[10px] font-medium leading-5 text-neutral-600">
                {arabic
                  ? "تصفح المنتجات والخدمات من واجهة GARHY TECH، واستعن بـ Hana AI داخل نطاق المتجر."
                  : "Browse products and services through GARHY TECH, with Hana AI available inside the store."}
              </p>
              <Link
                to="/catalog"
                className="mt-3 inline-flex min-h-9 items-center justify-center rounded-full bg-[#1769e0] px-4 text-[10px] font-black text-white shadow-[0_9px_22px_-12px_rgba(23,105,224,.9)] transition-transform active:scale-[.97]"
              >
                {arabic ? "تصفح المنتجات" : "Browse products"}
              </Link>
            </div>

            <motion.div
              aria-hidden
              animate={reducedMotion ? undefined : { y: [0, -4, 0], rotate: [0, 1, 0] }}
              transition={
                reducedMotion ? undefined : { duration: 5.5, repeat: Infinity, ease: "easeInOut" }
              }
              className="relative grid h-[122px] place-items-center"
            >
              <div className="absolute inset-3 rounded-full bg-white/90 shadow-[0_18px_34px_-24px_rgba(23,105,224,.75)]" />
              <img
                src="/assets/gt-hero-emblem.webp"
                alt=""
                width={512}
                height={512}
                loading="eager"
                decoding="async"
                className="relative z-10 h-[108px] w-[108px] object-contain drop-shadow-[0_14px_18px_rgba(23,105,224,.16)]"
              />
            </motion.div>
          </div>
        </div>
      </motion.section>

      <motion.section {...enter} className="border-y border-neutral-100 bg-white px-3 py-3">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-[14px] font-black text-neutral-950">
            {arabic ? "تصفح الأقسام" : "Browse categories"}
          </h2>
          <span className="text-[9px] font-semibold text-neutral-400">GARHY TECH</span>
        </div>
        <div className="grid grid-cols-4 gap-x-2 gap-y-3">
          {QUICK_CATEGORIES.map(({ slug, ar, en, Icon }, index) => {
            const tile = (
              <motion.span
                whileTap={reducedMotion ? undefined : { scale: 0.93 }}
                className="relative mx-auto grid aspect-square w-full max-w-[82px] place-items-center overflow-hidden rounded-2xl border border-blue-100/80 bg-[linear-gradient(145deg,#ffffff,#f1f6ff)] text-[#1769e0] shadow-[0_9px_24px_-22px_rgba(23,105,224,.8)]"
              >
                <span className="absolute inset-2 rounded-xl bg-white/60" aria-hidden />
                <Icon className="relative z-10 h-6 w-6" strokeWidth={1.9} aria-hidden />
                {index === 3 ? (
                  <span className="absolute end-1 top-1 z-20 rounded-full bg-[#1769e0] px-1.5 py-0.5 text-[7px] font-black text-white">
                    GT
                  </span>
                ) : null}
              </motion.span>
            );

            return (
              <div key={en} className="min-w-0 text-center">
                {slug ? (
                  <Link to="/catalog/$category" params={{ category: slug }} className="block">
                    {tile}
                    <span className="mt-1.5 block line-clamp-2 text-[9px] font-bold leading-3 text-neutral-800">
                      {arabic ? ar : en}
                    </span>
                  </Link>
                ) : (
                  <Link to="/catalog" className="block">
                    {tile}
                    <span className="mt-1.5 block line-clamp-2 text-[9px] font-bold leading-3 text-neutral-800">
                      {arabic ? ar : en}
                    </span>
                  </Link>
                )}
              </div>
            );
          })}
        </div>
      </motion.section>

      {discoveryTiles.length > 0 ? (
        <motion.section {...enter} className="bg-white px-3 py-3">
          <div className="mb-2.5 flex items-end justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-black text-neutral-950">
                {arabic ? "اكتشف من الكتالوج" : "Discover the catalog"}
              </h2>
              <p className="mt-0.5 text-[9px] font-medium text-neutral-500">
                {arabic
                  ? "محتوى مرتبط بالمنتجات المتاحة حاليًا"
                  : "Content linked to currently available catalog data"}
              </p>
            </div>
          </div>

          <div
            className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain pb-1 touch-pan-x"
            role="region"
            aria-label={arabic ? "بطاقات استكشاف الكتالوج" : "Catalog discovery cards"}
            tabIndex={0}
          >
            {discoveryTiles.map((tile, index) => {
              const sample = tile.products[0];
              return (
                <motion.div
                  key={tile.key}
                  initial={reducedMotion ? false : { opacity: 0.88, scale: 0.985 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true, amount: 0.35 }}
                  transition={
                    reducedMotion
                      ? { duration: 0 }
                      : { duration: 0.28, delay: index * 0.04, ease: [0.22, 1, 0.36, 1] }
                  }
                  className="min-w-[176px] snap-start"
                >
                  <Link
                    to="/catalog"
                    className={`relative block min-h-[132px] overflow-hidden rounded-2xl border border-neutral-200/70 bg-gradient-to-br ${tile.surface} p-3 shadow-[0_12px_30px_-26px_rgba(23,105,224,.7)] transition-transform active:scale-[.985]`}
                  >
                    <div className="grid grid-cols-[1fr_66px] items-center gap-2">
                      <div className="min-w-0">
                        <strong className="block text-[12px] font-black text-neutral-950">
                          {arabic ? tile.titleAr : tile.titleEn}
                        </strong>
                        <span className="mt-1 block text-[9px] font-medium leading-4 text-neutral-600">
                          {arabic ? tile.hintAr : tile.hintEn}
                        </span>
                        <span className="mt-2 inline-flex rounded-full bg-white/85 px-2 py-1 text-[8px] font-extrabold text-[#1769e0] shadow-sm">
                          {arabic ? "استكشف" : "Explore"}
                        </span>
                      </div>
                      <div className="grid h-[72px] w-[66px] place-items-center overflow-hidden rounded-xl bg-white/80 shadow-sm">
                        {sample?.image_url ? (
                          <img
                            src={sample.image_url}
                            alt=""
                            loading="lazy"
                            decoding="async"
                            className="h-full w-full object-contain p-1.5"
                          />
                        ) : (
                          <Sparkles className="h-6 w-6 text-[#1769e0]/55" aria-hidden />
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </motion.section>
      ) : null}

      <div className="h-2 bg-[#f4f6f9]" />
      <MobileReferenceRail
        titleAr="الأفضل مبيعًا عشانك"
        titleEn="Best sellers for you"
        products={data.bestSellers}
      />
      <div className="h-2 bg-[#f4f6f9]" />
      <MobileReferenceRail
        titleAr="مقترح لك"
        titleEn="Recommended for you"
        products={data.recommended}
      />
      <div className="h-2 bg-[#f4f6f9]" />
      <MobileReferenceRail
        titleAr="وصل حديثًا"
        titleEn="New arrivals"
        products={data.newArrivals}
      />
      <div className="h-2 bg-[#f4f6f9]" />
      <MobileReferenceRail titleAr="رائج الآن" titleEn="Trending now" products={data.trending} />
    </div>
  );
}
