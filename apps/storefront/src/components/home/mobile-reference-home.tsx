import { Link } from "@tanstack/react-router";
import {
  BadgePercent,
  Gamepad2,
  Grid3X3,
  Headphones,
  Laptop,
  MonitorSmartphone,
  PackageOpen,
  ShoppingBag,
  Smartphone,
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
  href?: "/offers";
  image?: string;
  ar: string;
  en: string;
  Icon: LucideIcon;
  visual: MarketCategoryKey;
}> = [
  {
    slug: null,
    href: "/offers",
    image: "/assets/category-scenes/offers.svg",
    ar: "العروض",
    en: "Offers",
    Icon: PackageOpen,
    visual: "internationalProducts",
  },
  {
    slug: "tv",
    ar: "الشاشات",
    en: "Screens",
    Icon: MonitorSmartphone,
    visual: "tv",
  },
  {
    slug: "mobiles-accessories",
    ar: "الهواتف",
    en: "Phones",
    Icon: Smartphone,
    visual: "phones",
  },
  {
    slug: "electronics",
    ar: "الحواسيب",
    en: "Computers",
    Icon: Laptop,
    visual: "computers",
  },
  {
    slug: "audio",
    ar: "الصوتيات",
    en: "Audio",
    Icon: Headphones,
    visual: "audio",
  },
  {
    slug: "gaming",
    ar: "الألعاب",
    en: "Gaming",
    Icon: Gamepad2,
    visual: "gaming",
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
  href: "/catalog";
  image: string;
  imageSrcSet?: string;
  imageAltAr: string;
  imageAltEn: string;
  surface: string;
  copySide?: "left" | "right";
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
    image: "/assets/banners/hawiya-gaming-hero.svg",
    imageAltAr: "منصة ألعاب تضم جهاز ألعاب منزليًا ووحدة تحكم وشاشة وسماعة رأس",
    imageAltEn: "Gaming console, controller, display and headset on an illuminated stage",
    eyebrowAr: "HΛW¥Λ STORE",
    eyebrowEn: "HΛW¥Λ STORE",
    titleAr: "أحدث أجهزة الألعاب بأفضل الأسعار",
    titleEn: "The latest gaming devices at better prices",
    bodyAr: "PlayStation · Xbox · Nintendo",
    bodyEn: "PlayStation · Xbox · Nintendo",
    ctaAr: "تسوق الآن",
    ctaEn: "Shop now",
    href: "/catalog",
    surface: "gt-hero-electric",
    copySide: "left",
  },
  {
    key: "categories",
    image: "/assets/banners/hawiya-smart-electronics-hero.svg",
    imageAltAr: "سماعات رأس وهاتف ذكي وسماعات أذن وساعة ذكية على منصة مضاءة",
    imageAltEn: "Headphones, smartphone, earbuds and smartwatch on an illuminated stage",
    eyebrowAr: "HΛW¥Λ STORE",
    eyebrowEn: "HΛW¥Λ STORE",
    titleAr: "إلكترونيات ذكية لحياة أسهل",
    titleEn: "Smart electronics for easier living",
    bodyAr: "هواتف · سماعات · ساعات ذكية · إكسسوارات",
    bodyEn: "Phones · headphones · smartwatches · accessories",
    ctaAr: "اكتشف الإلكترونيات",
    ctaEn: "Explore electronics",
    href: "/catalog",
    surface: "gt-hero-engineered",
    copySide: "right",
  },
  {
    key: "account",
    image: "/assets/banners/hawiya-3d-logistics.svg",
    imageAltAr: "مشهد ثلاثي الأبعاد لشاحنة توصيل وطرود أمام كرة أرضية",
    imageAltEn: "A 3D delivery truck and parcel scene in front of a globe",
    eyebrowAr: "HΛW¥Λ | 34 Markets",
    eyebrowEn: "HΛW¥Λ | 34 Markets",
    titleAr: "من اختيارك إلى متابعة طلبك",
    titleEn: "From your selection to your order",
    bodyAr: "اجمع اختياراتك وتابع تفاصيل طلبك من مكان واحد.",
    bodyEn: "Keep your selections and order details together in one place.",
    ctaAr: "ابدأ التسوق",
    ctaEn: "Start shopping",
    href: "/catalog",
    surface: "gt-hero-account",
    copySide: "right",
  },
];

export function MobileReferenceHome({ data }: { data: HomePageData }) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [reducedMotion, setReducedMotion] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const preloadedHeroImages = useRef(new Map<string, HTMLImageElement>());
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
    const media = window.matchMedia("(max-width: 767px)");
    const preloadNext = () => {
      if (!media.matches) return;
      const nextSlide = HERO_SLIDES[(activeSlide + 1) % HERO_SLIDES.length];
      if (preloadedHeroImages.current.has(nextSlide.image)) return;

      const preload = new window.Image();
      preload.decoding = "async";
      preload.sizes = "calc(100vw - 24px)";
      if (nextSlide.imageSrcSet) preload.srcset = nextSlide.imageSrcSet;
      preload.src = nextSlide.image;
      preloadedHeroImages.current.set(nextSlide.image, preload);
    };

    preloadNext();
    media.addEventListener("change", preloadNext);
    return () => media.removeEventListener("change", preloadNext);
  }, [activeSlide]);

  useEffect(() => {
    if (reducedMotion) return undefined;
    let timer: number | undefined;
    const syncTimer = () => {
      if (timer !== undefined) window.clearInterval(timer);
      if (document.visibilityState !== "visible") return;
      timer = window.setInterval(() => {
        setActiveSlide((current) => (current + 1) % HERO_SLIDES.length);
      }, 5000);
    };

    syncTimer();
    document.addEventListener("visibilitychange", syncTimer);
    return () => {
      if (timer !== undefined) window.clearInterval(timer);
      document.removeEventListener("visibilitychange", syncTimer);
    };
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
          aria-roledescription="carousel"
        >
          <>
            {HERO_SLIDES.map((slide, index) => {
              if (index !== activeSlide) return null;
              return (
                <div
                  key={slide.key}
                  className={
                    "relative aspect-[1.95/1] min-h-[206px] max-h-[380px] overflow-hidden border border-white/10 " +
                    slide.surface +
                    " text-white shadow-[0_22px_52px_-28px_rgba(0,0,0,.92)]"
                  }
                  data-home-hero-card
                  dir="ltr"
                >
                  <picture className="absolute inset-0 block h-full w-full">
                    <source
                      media="(max-width: 767px)"
                      srcSet={slide.imageSrcSet ?? slide.image}
                      sizes="calc(100vw - 24px)"
                    />
                    <img
                      src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
                      alt={arabic ? slide.imageAltAr : slide.imageAltEn}
                      className="h-full w-full object-cover object-left"
                      loading="eager"
                      fetchPriority={index === 0 ? "high" : "auto"}
                      decoding="async"
                      data-home-hero-image
                    />
                  </picture>
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      backgroundImage:
                        slide.copySide === "left"
                          ? "linear-gradient(90deg,rgba(5,7,10,.97) 0%,rgba(5,7,10,.82) 38%,rgba(5,7,10,.18) 68%,rgba(5,7,10,0) 100%)"
                          : "linear-gradient(90deg,rgba(5,7,10,0) 0%,rgba(5,7,10,.08) 28%,rgba(5,7,10,.78) 61%,rgba(5,7,10,.97) 100%)",
                    }}
                    aria-hidden="true"
                  />
                  <div
                    className={`relative z-10 flex h-full min-h-[206px] items-center px-4 py-5 sm:px-6 ${
                      slide.copySide === "left" ? "justify-start" : "justify-end"
                    }`}
                  >
                    <div
                      className={`min-w-0 ${slide.copySide === "left" ? "w-[58%]" : "w-[62%]"}`}
                      dir={arabic ? "rtl" : "ltr"}
                    >
                      <span className="inline-flex max-w-full items-center rounded-full border border-[#ff984f]/45 bg-black/55 px-2.5 py-1 text-[8px] font-black tracking-[.14em] text-[#ffd1ad] shadow-[0_5px_18px_-12px_rgba(242,106,33,.8)]">
                        {arabic ? slide.eyebrowAr : slide.eyebrowEn}
                      </span>
                      <h1 className="mt-2 text-[18px] font-black leading-[1.28] tracking-[-.02em] text-white sm:text-[20px]">
                        {arabic ? slide.titleAr : slide.titleEn}
                      </h1>
                      <p className="mt-2 text-[10px] font-medium leading-[1.65] text-white/75 sm:text-[11px]">
                        {arabic ? slide.bodyAr : slide.bodyEn}
                      </p>
                      <Link
                        to={slide.href}
                        className="mt-3 inline-flex min-h-9 items-center justify-center rounded-full border border-white/15 bg-[#f26a21] px-4 text-[10px] font-black text-white shadow-[0_12px_28px_-17px_rgba(242,106,33,.95)] transition-transform active:scale-[.97]"
                      >
                        {arabic ? slide.ctaAr : slide.ctaEn}
                      </Link>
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
          <Link to="/catalog" className="text-[10px] font-black text-[#f26a21]">
            {arabic ? "الكل" : "All"}
          </Link>
        </div>
        <div className="no-scrollbar flex snap-x gap-3 overflow-x-auto px-3 pb-1 touch-pan-x">
          {QUICK_CATEGORIES.map(({ slug, href, image, ar, en, Icon, visual }) => {
            const content = (
              <>
                <span
                  data-quick-category={visual}
                  style={
                    {
                      "--gt-category-scene": `url("${image ?? CATEGORY_VISUAL_ASSETS[visual]}")`,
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
            return href ? (
              <Link key={en} to={href} className="w-[82px] shrink-0 snap-start text-center">
                {content}
              </Link>
            ) : slug ? (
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
