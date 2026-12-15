import { Link } from "@tanstack/react-router";
import {
  BadgePercent,
  Boxes,
  GraduationCap,
  Grid3X3,
  HeartPulse,
  Home,
  MonitorSmartphone,
  PackageOpen,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Store,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { MobileReferenceRail } from "@/components/commerce/mobile-reference-rail";
import { useLanguage } from "@/hooks/use-language";
import type { HomePageData } from "@/lib/api/catalog.functions";
import { CATEGORY_VISUAL_ASSETS } from "@/lib/commerce/category-visuals";
import type { MarketCategoryKey } from "@/lib/commerce/market-experience";

const QUICK_CATEGORIES: Array<{
  slug: string | null;
  ar: string;
  en: string;
  Icon: LucideIcon;
  visual: MarketCategoryKey;
}> = [
  {
    slug: "mobiles-accessories",
    ar: "الجوالات",
    en: "Mobiles",
    Icon: Smartphone,
    visual: "phones",
  },
  {
    slug: "electronics",
    ar: "الإلكترونيات",
    en: "Electronics",
    Icon: MonitorSmartphone,
    visual: "computers",
  },
  {
    slug: "home-kitchen",
    ar: "البيت والمطبخ",
    en: "Home & kitchen",
    Icon: Home,
    visual: "kitchen",
  },
  { slug: "women-fashion", ar: "الأزياء", en: "Fashion", Icon: Shirt, visual: "fashion" },
  { slug: "beauty", ar: "الجمال", en: "Beauty", Icon: Sparkles, visual: "beauty" },
  { slug: "personal-care", ar: "العناية", en: "Care", Icon: HeartPulse, visual: "beauty" },
  { slug: null, ar: "المدرسة", en: "School", Icon: GraduationCap, visual: "books" },
  {
    slug: null,
    ar: "كل الأقسام",
    en: "All categories",
    Icon: Grid3X3,
    visual: "internationalProducts",
  },
];

type HeroSlide = {
  key: string;
  eyebrowAr: string;
  eyebrowEn: string;
  titleAr: string;
  titleEn: string;
  bodyAr: string;
  bodyEn: string;
  ctaAr: string;
  ctaEn: string;
  href: "/catalog" | "/auth";
  Icon: LucideIcon;
  surface: string;
  glow: string;
};

type CampaignTile = {
  key: string;
  titleAr: string;
  titleEn: string;
  hintAr: string;
  hintEn: string;
  href: "/catalog" | "/auth";
  Icon: LucideIcon;
  surface: string;
};

const HERO_SLIDES: HeroSlide[] = [
  {
    key: "catalog",
    eyebrowAr: "HΛW¥Λ STORE",
    eyebrowEn: "HΛW¥Λ STORE",
    titleAr: "تسوّق من واجهة أسرع وأوضح",
    titleEn: "Shop through a faster, clearer marketplace",
    bodyAr: "تصفح الأقسام والمنتجات المتاحة من مكان واحد.",
    bodyEn: "Browse available categories and products in one place.",
    ctaAr: "ابدأ التسوق",
    ctaEn: "Start shopping",
    href: "/catalog",
    Icon: ShoppingBag,
    surface: "gt-hero-electric",
    glow: "bg-orange-300/25",
  },
  {
    key: "categories",
    eyebrowAr: "كل الأقسام",
    eyebrowEn: "ALL CATEGORIES",
    titleAr: "اختصر الطريق إلى القسم الذي تريده",
    titleEn: "Jump straight to the category you need",
    bodyAr: "هيكل متجر منظم للتصفح السريع على الهاتف.",
    bodyEn: "A structured marketplace designed for fast mobile browsing.",
    ctaAr: "عرض الأقسام",
    ctaEn: "Browse categories",
    href: "/catalog",
    Icon: Boxes,
    surface: "gt-hero-engineered",
    glow: "bg-orange-300/25",
  },
  {
    key: "account",
    eyebrowAr: "حساب HΛW¥Λ STORE",
    eyebrowEn: "HΛW¥Λ STORE ACCOUNT",
    titleAr: "ادخل إلى حسابك وأكمل تجربتك",
    titleEn: "Sign in and continue your shopping experience",
    bodyAr: "الوصول للحساب والطلبات والإعدادات من واجهة واحدة.",
    bodyEn: "Access your account, orders and settings from one place.",
    ctaAr: "فتح الحساب",
    ctaEn: "Open account",
    href: "/auth",
    Icon: Store,
    surface: "gt-hero-account",
    glow: "bg-orange-300/25",
  },
];

export function MobileReferenceHome({ data }: { data: HomePageData }) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const hasProducts = [data.bestSellers, data.recommended, data.newArrivals, data.trending].some(
    (products) => products.length > 0,
  );

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (reducedMotion) return undefined;
    const timer = window.setInterval(() => {
      setActiveSlide((current) => (current + 1) % HERO_SLIDES.length);
    }, 5000);
    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const campaignTiles = useMemo<CampaignTile[]>(() => {
    const tiles: CampaignTile[] = [
      {
        key: "categories",
        titleAr: "كل الأقسام",
        titleEn: "All categories",
        hintAr: data.categories.length
          ? `${data.categories.length} قسمًا متاحًا للتصفح`
          : "تصفح هيكل المتجر بالكامل",
        hintEn: data.categories.length
          ? `${data.categories.length} categories available`
          : "Browse the complete store structure",
        href: "/catalog",
        Icon: Grid3X3,
        surface: "bg-[#fff0e5] text-[#f26a21]",
      },
    ];

    if (data.newArrivals.length > 0) {
      tiles.push({
        key: "new",
        titleAr: "وصل حديثًا",
        titleEn: "New arrivals",
        hintAr: `${data.newArrivals.length} منتجات ضمن أحدث الإضافات`,
        hintEn: `${data.newArrivals.length} recently added products`,
        href: "/catalog",
        Icon: PackageOpen,
        surface: "bg-[#f5f1ed] text-[#332820]",
      });
    } else {
      tiles.push({
        key: "catalog",
        titleAr: "استكشف المتجر",
        titleEn: "Explore the store",
        hintAr: "تصفح المنتجات المتاحة فعليًا",
        hintEn: "Browse products that are actually available",
        href: "/catalog",
        Icon: ShoppingBag,
        surface: "bg-[#f5f1ed] text-[#332820]",
      });
    }

    if (data.flashDeals.length > 0) {
      tiles.push({
        key: "offers",
        titleAr: "عروض متاحة",
        titleEn: "Available offers",
        hintAr: `${data.flashDeals.length} عروض مرتبطة بالكتالوج`,
        hintEn: `${data.flashDeals.length} catalog-backed offers`,
        href: "/catalog",
        Icon: BadgePercent,
        surface: "bg-[#fff0e5] text-[#e85d16]",
      });
    } else {
      tiles.push({
        key: "account",
        titleAr: "حسابي",
        titleEn: "My account",
        hintAr: "الدخول والطلبات والإعدادات",
        hintEn: "Sign in, orders and settings",
        href: "/auth",
        Icon: Store,
        surface: "bg-[#f5f1ed] text-[#332820]",
      });
    }

    return tiles;
  }, [data.categories.length, data.flashDeals.length, data.newArrivals.length]);

  const goToSlide = (index: number) => {
    setActiveSlide((index + HERO_SLIDES.length) % HERO_SLIDES.length);
  };

  const handleTouchEnd = (event: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const delta = event.changedTouches[0]?.clientX - touchStartX.current;
    touchStartX.current = null;
    if (!delta || Math.abs(delta) < 36) return;
    goToSlide(activeSlide + (delta < 0 ? 1 : -1));
  };

  return (
    <div className="bg-[#fffaf6] pb-3 md:hidden" data-reference-mobile-home>
      <section
        className="gt-mobile-masthead px-3 pb-3 pt-2"
        aria-label={arabic ? "عروض المتجر" : "Store highlights"}
      >
        <div
          className="relative overflow-hidden rounded-[20px] shadow-[0_14px_34px_-24px_rgba(15,43,91,.85)]"
          onTouchStart={(event) => {
            touchStartX.current = event.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={handleTouchEnd}
          data-home-auto-hero
          data-auto-advance-ms="5000"
        >
          <>
            {HERO_SLIDES.map((slide, index) => {
              if (index !== activeSlide) return null;
              const { Icon } = slide;
              return (
                <div
                  key={slide.key}
                  className={`relative min-h-[166px] overflow-hidden ${slide.surface} px-4 py-4 text-white`}
                  data-home-hero-card
                >
                  <span
                    className={`pointer-events-none absolute -end-8 -top-12 h-40 w-40 rounded-full ${slide.glow} blur-3xl`}
                    aria-hidden
                  />
                  <span
                    className="pointer-events-none absolute -bottom-16 -start-10 h-36 w-36 rounded-full bg-white/10 blur-3xl"
                    aria-hidden
                  />
                  <div className="relative z-10 grid min-h-[134px] grid-cols-[1fr_92px] items-center gap-3">
                    <div className="min-w-0">
                      <span className="text-[8px] font-black tracking-[.14em] text-white/70">
                        {arabic ? slide.eyebrowAr : slide.eyebrowEn}
                      </span>
                      <h1 className="mt-2 max-w-[220px] text-[19px] font-black leading-[1.3] tracking-[-.02em]">
                        {arabic ? slide.titleAr : slide.titleEn}
                      </h1>
                      <p className="mt-1.5 max-w-[220px] text-[9px] font-medium leading-[1.65] text-white/72">
                        {arabic ? slide.bodyAr : slide.bodyEn}
                      </p>
                      <Link
                        to={slide.href}
                        className="mt-3 inline-flex min-h-8 items-center justify-center rounded-full bg-white px-3.5 text-[9px] font-black text-[#171310] shadow-[0_8px_18px_-12px_rgba(0,0,0,.55)] transition-transform active:scale-[.97]"
                      >
                        {arabic ? slide.ctaAr : slide.ctaEn}
                      </Link>
                    </div>
                    <div
                      className="relative grid h-[96px] place-items-center"
                      data-home-banner-media-slot
                    >
                      <div className="absolute h-[82px] w-[82px] rounded-full border border-white/20 bg-white/10 shadow-[inset_0_1px_0_rgba(255,255,255,.25)] backdrop-blur-sm" />
                      <Icon
                        className="relative z-10 h-10 w-10 text-white drop-shadow"
                        strokeWidth={1.55}
                        aria-hidden
                      />
                      <svg
                        className="absolute bottom-1 h-3 w-3 text-white/55"
                        viewBox="0 0 120 120"
                        fill="currentColor"
                        aria-hidden
                        focusable="false"
                      >
                        <path d="M24 20H44V54H76V20H96V100H76V66H44V100H24Z" />
                      </svg>
                    </div>
                  </div>
                </div>
              );
            })}
          </>

          <div
            className="absolute bottom-2.5 start-1/2 z-20 flex -translate-x-1/2 gap-1.5"
            aria-label={arabic ? "مؤشر العروض" : "Banner position"}
          >
            {HERO_SLIDES.map((slide, index) => (
              <button
                key={slide.key}
                type="button"
                aria-label={`${arabic ? "عرض" : "Slide"} ${index + 1}`}
                aria-current={index === activeSlide ? "true" : undefined}
                onClick={() => goToSlide(index)}
                className={`h-1.5 rounded-full transition-[width,background-color] duration-150 ${index === activeSlide ? "w-5 bg-white" : "w-1.5 bg-white/45"}`}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="border-y border-neutral-100 bg-white py-3">
        <div className="mb-2 flex items-center justify-between px-3">
          <h2 className="text-[14px] font-black text-neutral-950">
            {arabic ? "تسوق حسب القسم" : "Shop by category"}
          </h2>
          <Link
            to="/catalog"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-2 text-[10px] font-black text-[#f26a21] transition-colors hover:bg-[#fff0e5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f26a21]/40"
          >
            {arabic ? "الكل" : "All"}
          </Link>
        </div>
        <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-3 pb-1 touch-pan-x">
          {QUICK_CATEGORIES.map(({ slug, ar, en, Icon, visual }) => {
            const content = (
              <>
                <span
                  data-quick-category={visual}
                  style={
                    {
                      "--gt-category-scene": `url("${CATEGORY_VISUAL_ASSETS[visual]}")`,
                    } as CSSProperties
                  }
                  className="quick-category-art relative mx-auto grid h-[68px] w-full min-h-[58px] place-items-end overflow-hidden rounded-[16px] border border-orange-100 shadow-[0_10px_24px_-18px_rgba(23,19,16,.8)]"
                >
                  <Icon
                    className="relative z-10 mb-2 me-2 h-5 w-5 text-white drop-shadow"
                    strokeWidth={1.8}
                    aria-hidden
                  />
                </span>
                <span className="mt-1.5 block line-clamp-2 text-[8px] font-bold leading-3 text-neutral-750">
                  {arabic ? ar : en}
                </span>
              </>
            );
            return slug ? (
              <Link
                key={en}
                to="/catalog/$category"
                params={{ category: slug }}
                className="w-[82px] shrink-0 snap-start text-center"
              >
                {content}
              </Link>
            ) : (
              <Link key={en} to="/catalog" className="w-[82px] shrink-0 snap-start text-center">
                {content}
              </Link>
            );
          })}
        </div>
      </section>

      <section
        className="bg-[#f3f4f6] px-3 py-3"
        aria-label={arabic ? "استكشف المتجر" : "Explore the store"}
      >
        <div className="grid grid-cols-2 gap-2">
          {campaignTiles.map(
            ({ key, titleAr, titleEn, hintAr, hintEn, href, Icon, surface }, index) => (
              <div key={key} className={index === 0 ? "col-span-2" : ""}>
                <Link
                  to={href}
                  data-arrowless-card
                  className={`flex min-h-[82px] items-center gap-3 rounded-[18px] border border-white bg-white p-3 shadow-[0_10px_28px_-24px_rgba(15,23,42,.45)] transition-transform active:scale-[.985] ${index === 0 ? "justify-between" : "flex-col items-start"}`}
                >
                  <span
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-[14px] ${surface}`}
                  >
                    <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <strong className="block text-[11px] font-black text-neutral-950">
                      {arabic ? titleAr : titleEn}
                    </strong>
                    <span className="mt-0.5 block text-[8px] font-medium leading-4 text-neutral-600">
                      {arabic ? hintAr : hintEn}
                    </span>
                  </span>
                </Link>
              </div>
            ),
          )}
        </div>
      </section>

      {hasProducts ? (
        <>
          <MobileReferenceRail
            titleAr="الأفضل مبيعًا"
            titleEn="Best sellers"
            products={data.bestSellers}
          />
          <div className="h-2 bg-[#f3f4f6]" />
          <MobileReferenceRail
            titleAr="مقترح لك"
            titleEn="Recommended for you"
            products={data.recommended}
          />
          <div className="h-2 bg-[#f3f4f6]" />
          <MobileReferenceRail
            titleAr="وصل حديثًا"
            titleEn="New arrivals"
            products={data.newArrivals}
          />
          <div className="h-2 bg-[#f3f4f6]" />
          <MobileReferenceRail
            titleAr="رائج الآن"
            titleEn="Trending now"
            products={data.trending}
          />
        </>
      ) : (
        <section className="bg-white px-3 pb-3 pt-1" data-reference-mobile-empty-catalog>
          <Link
            to="/catalog"
            data-arrowless-card
            className="flex min-h-[58px] items-center gap-3 rounded-[16px] border border-neutral-100 bg-[#fffaf6] px-3 shadow-[0_8px_22px_-22px_rgba(15,23,42,.45)]"
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#fff0e5] text-[#f26a21]">
              <PackageOpen className="h-4.5 w-4.5" aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <strong className="block text-[10px] font-black text-neutral-950">
                {arabic
                  ? "المنتجات ستظهر هنا عند توفرها"
                  : "Products will appear here when available"}
              </strong>
              <span className="mt-0.5 block text-[8px] font-medium text-neutral-600">
                {arabic ? "لا نعرض مخزونًا تجريبيًا" : "We do not show demo inventory"}
              </span>
            </span>
          </Link>
        </section>
      )}
    </div>
  );
}
