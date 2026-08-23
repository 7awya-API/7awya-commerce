import { Link } from "@tanstack/react-router";
import {
  Car,
  Droplets,
  Globe2,
  Home,
  Leaf,
  MonitorSmartphone,
  Shield,
  Shirt,
  Sparkles,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useMemo, useRef } from "react";

import { MobileReferenceProductCard } from "@/components/commerce/mobile-reference-product-card";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogProduct } from "@/lib/api/catalog.functions";
import {
  getMarketExperience,
  type MarketCategoryKey,
} from "@/lib/commerce/market-experience";
import "@/gt-surface-system.css";

type InterestCard = {
  key: MarketCategoryKey;
  slug: string;
  Icon: LucideIcon;
  zone: "commerce" | "agro" | "automotive";
};

const INTERESTS: readonly InterestCard[] = [
  {
    key: "computers",
    slug: "electronics",
    Icon: MonitorSmartphone,
    zone: "commerce",
  },
  {
    key: "kitchen",
    slug: "home-kitchen",
    Icon: Home,
    zone: "commerce",
  },
  {
    key: "fashion",
    slug: "women-fashion",
    Icon: Shirt,
    zone: "commerce",
  },
  { key: "beauty", slug: "beauty", Icon: Sparkles, zone: "commerce" },
  {
    key: "agriculturalSeeds",
    slug: "agricultural-seeds",
    Icon: Leaf,
    zone: "agro",
  },
  {
    key: "agriculturalPesticides",
    slug: "agricultural-pesticides",
    Icon: Shield,
    zone: "agro",
  },
  {
    key: "agriculturalMachinery",
    slug: "agricultural-machinery",
    Icon: Wrench,
    zone: "agro",
  },
  {
    key: "irrigationEquipment",
    slug: "irrigation-equipment",
    Icon: Droplets,
    zone: "agro",
  },
  { key: "automotive", slug: "automotive", Icon: Car, zone: "automotive" },
  {
    key: "automotiveParts",
    slug: "automotive-parts",
    Icon: Wrench,
    zone: "automotive",
  },
] as const;

function useContinuousRail(speedPxPerSecond: number, reverse = false) {
  const ref = useRef<HTMLDivElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const paused = useRef(false);
  const reducedMotion = useRef(false);
  const resumeTimer = useRef<number | null>(null);

  useEffect(() => {
    const node = ref.current;
    const firstCopy = copyRef.current;
    if (!node || !firstCopy) return undefined;

    reducedMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion.current) {
      node.dataset.railMotionState = "reduced";
      return undefined;
    }

    let frame = 0;
    let last = performance.now();
    let loopCount = 0;

    const cycleWidth = () => firstCopy.getBoundingClientRect().width;

    const initialize = () => {
      const cycle = cycleWidth();
      if (cycle <= 0) return false;
      if (reverse && node.scrollLeft < cycle * 0.25) node.scrollLeft = cycle;
      node.dataset.railMotionState = paused.current ? "paused" : "running";
      node.dataset.railLoopCount = String(loopCount);
      return true;
    };

    const tick = (now: number) => {
      const elapsed = Math.min(now - last, 48);
      last = now;

      const cycle = cycleWidth();
      if (!paused.current && cycle > 0) {
        let next =
          node.scrollLeft + (elapsed / 1000) * speedPxPerSecond * (reverse ? -1 : 1);
        let wrapped = false;

        while (next >= cycle) {
          next -= cycle;
          wrapped = true;
        }
        while (next < 0) {
          next += cycle;
          wrapped = true;
        }

        node.scrollLeft = next;
        if (wrapped) {
          loopCount += 1;
          node.dataset.railLoopCount = String(loopCount);
        }
      }

      frame = window.requestAnimationFrame(tick);
    };

    initialize();
    frame = window.requestAnimationFrame(tick);
    const onVisibilityChange = () => {
      last = performance.now();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.cancelAnimationFrame(frame);
    };
  }, [reverse, speedPxPerSecond]);

  useEffect(
    () => () => {
      if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current);
    },
    [],
  );

  const pause = () => {
    if (reducedMotion.current) return;
    paused.current = true;
    if (ref.current) ref.current.dataset.railMotionState = "paused";
    if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current);
  };

  const resume = (delay = 900) => {
    if (reducedMotion.current) return;
    if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current);
    if (ref.current) ref.current.dataset.railMotionState = "resuming";
    resumeTimer.current = window.setTimeout(() => {
      paused.current = false;
      if (ref.current) ref.current.dataset.railMotionState = "running";
    }, delay);
  };

  return {
    ref,
    copyRef,
    handlers: {
      onPointerDown: pause,
      onPointerUp: () => resume(1100),
      onPointerCancel: () => resume(650),
      onTouchStart: pause,
      onTouchEnd: () => resume(1100),
      onScroll: () => {
        if (paused.current) resume(1200);
      },
      onWheel: () => {
        pause();
        resume(1100);
      },
      onFocusCapture: pause,
      onBlurCapture: () => resume(450),
    },
    direction: reverse ? "reverse" : "forward",
  };
}

function InterestRail({ locale }: { locale: string }) {
  const arabic = locale.startsWith("ar");
  const experience = getMarketExperience(locale);
  const rail = useContinuousRail(24, arabic);

  return (
    <div
      ref={rail.ref}
      {...rail.handlers}
      dir="ltr"
      className="gt-continuous-viewport"
      data-continuous-interest-rail
      data-auto-scroll-speed="24"
      data-rail-direction={rail.direction}
      data-rail-motion-state="initializing"
      aria-label={arabic ? "تسوق حسب طلبك" : "Shop by your interests"}
    >
      <div className="gt-continuous-track">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            ref={copy === 0 ? rail.copyRef : undefined}
            className="gt-continuous-copy gt-continuous-copy--interest"
            data-continuous-copy={copy}
            aria-hidden={copy === 1 ? true : undefined}
            inert={copy === 1 ? true : undefined}
          >
            {INTERESTS.map(({ key, slug, Icon, zone }) => (
              <Link
                key={`${copy}-${slug}`}
                to="/catalog/$category"
                params={{ category: slug }}
                dir={arabic ? "rtl" : "ltr"}
                aria-hidden={copy === 1 ? true : undefined}
                tabIndex={copy === 1 ? -1 : undefined}
                data-arrowless-card
                data-interest-key={key}
                data-zone={zone}
                className="gt-interest-card group flex flex-col items-center justify-center rounded-[22px] border border-blue-100/70 px-2 text-center text-neutral-900 shadow-[0_14px_32px_-28px_rgba(23,105,224,.8)] transition-transform active:scale-[.975]"
              >
                <span className="grid h-12 w-12 place-items-center rounded-[17px] border border-white/90 bg-white/80 text-[#1769e0] shadow-sm">
                  <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden />
                </span>
                <strong className="mt-2 line-clamp-2 min-h-8 text-[9px] font-black leading-4">
                  {experience.universe.labels[key]}
                </strong>
              </Link>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function CampaignRail({ arabic }: { arabic: boolean }) {
  const rail = useContinuousRail(20, arabic);
  const campaigns = [
    {
      key: "electric",
      Icon: Globe2,
      titleAr: "اكتشف GARHY TECH",
      titleEn: "Discover GARHY TECH",
      bodyAr: "تصفح الأقسام والمنتجات المتاحة من واجهة واحدة سريعة وواضحة.",
      bodyEn: "Browse available categories and products through one fast, clear storefront.",
    },
    {
      key: "agro",
      Icon: Leaf,
      titleAr: "منطقة الزراعة والري",
      titleEn: "Agriculture & irrigation",
      bodyAr: "بذور ومبيدات وآلات ومعدات ري تظهر حسب الكتالوج الفعلي.",
      bodyEn: "Seeds, crop protection, machinery and irrigation based on the live catalog.",
    },
    {
      key: "automotive",
      Icon: Car,
      titleAr: "السيارات وقطع الغيار",
      titleEn: "Cars & automotive parts",
      bodyAr: "بيانات المصنع أو المصدر لا تظهر إلا عندما تكون موثقة في بيانات المنتج.",
      bodyEn: "Manufacturer or source information appears only when verified in product data.",
    },
  ] as const;
  const campaignSequence = [...campaigns, ...campaigns];

  return (
    <div
      ref={rail.ref}
      {...rail.handlers}
      dir="ltr"
      className="gt-continuous-viewport"
      data-continuous-campaign-rail
      data-auto-scroll-speed="20"
      data-rail-direction={rail.direction}
      data-rail-motion-state="initializing"
      aria-label={arabic ? "مناطق GARHY TECH" : "GARHY TECH marketplace zones"}
    >
      <div className="gt-continuous-track">
        {[0, 1].map((copy) => (
          <div
            key={copy}
            ref={copy === 0 ? rail.copyRef : undefined}
            className="gt-continuous-copy gt-continuous-copy--campaign"
            data-continuous-copy={copy}
            aria-hidden={copy === 1 ? true : undefined}
            inert={copy === 1 ? true : undefined}
          >
            {campaignSequence.map(
              ({ key, Icon, titleAr, titleEn, bodyAr, bodyEn }, campaignIndex) => (
              <Link
                key={`${copy}-${campaignIndex}-${key}`}
                to="/catalog"
                dir={arabic ? "rtl" : "ltr"}
                aria-hidden={copy === 1 || campaignIndex >= campaigns.length ? true : undefined}
                tabIndex={copy === 1 || campaignIndex >= campaigns.length ? -1 : undefined}
                data-arrowless-card
                data-campaign={key}
                className="gt-campaign-card relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/15 p-4 text-white shadow-[0_20px_44px_-32px_rgba(3,14,35,.9)]"
              >
                <span className="relative z-10 grid h-10 w-10 place-items-center rounded-[14px] border border-white/15 bg-white/10 backdrop-blur-sm">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <span className="relative z-10">
                  <strong className="block text-[14px] font-black leading-5 md:text-base">
                    {arabic ? titleAr : titleEn}
                  </strong>
                  <span className="mt-1 block max-w-[235px] text-[9px] font-medium leading-4 text-white/75 md:text-[10px]">
                    {arabic ? bodyAr : bodyEn}
                  </span>
                </span>
              </Link>
              ),
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ProductMotionRail({ products, arabic }: { products: CatalogProduct[]; arabic: boolean }) {
  const rail = useContinuousRail(18, arabic);
  const items = useMemo(() => products.slice(0, 8), [products]);
  const cycleItems = useMemo(
    () =>
      items.length === 0
        ? []
        : Array.from({ length: Math.max(8, items.length) }, (_, index) => ({
            product: items[index % items.length],
            original: index < items.length,
            cycleIndex: index,
          })),
    [items],
  );

  if (items.length < 2) return null;

  return (
    <section
      className="gt-surface-section gt-surface-commerce py-3"
      data-continuous-product-section
    >
      <div className="mb-2.5 flex items-center justify-between px-3">
        <div>
          <span className="text-[8px] font-black tracking-[.14em] text-[#1769e0]">
            GT DISCOVERY
          </span>
          <h2 className="mt-0.5 text-[14px] font-black text-foreground md:text-lg">
            {arabic ? "منتجات تتحرك معك" : "Products that move with you"}
          </h2>
        </div>
        <span className="rounded-full border border-blue-100 bg-blue-50 px-2 py-1 text-[8px] font-black text-[#1769e0] dark:border-blue-900 dark:bg-blue-950/50">
          {arabic ? "اسحب بحرية" : "Swipe freely"}
        </span>
      </div>

      <div
        ref={rail.ref}
        {...rail.handlers}
        dir="ltr"
        className="gt-continuous-viewport"
        data-continuous-product-rail
        data-auto-scroll-speed="18"
        data-rail-direction={rail.direction}
        data-rail-motion-state="initializing"
      >
        <div className="gt-continuous-track">
          {[0, 1].map((copy) => (
            <div
              key={copy}
              ref={copy === 0 ? rail.copyRef : undefined}
              className="gt-continuous-copy gt-continuous-copy--product"
              data-continuous-copy={copy}
              aria-hidden={copy === 1 ? true : undefined}
              inert={copy === 1 ? true : undefined}
            >
              {cycleItems.map(({ product, original, cycleIndex }) => (
                <div
                  key={`${copy}-${cycleIndex}-${product.id}`}
                  dir={arabic ? "rtl" : "ltr"}
                  aria-hidden={copy === 1 || !original ? true : undefined}
                  inert={copy === 1 || !original ? true : undefined}
                >
                  <MobileReferenceProductCard product={product} />
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function GTPremiumDiscovery({ products }: { products: CatalogProduct[] }) {
  const { locale } = useLanguage();
  const arabic = locale.startsWith("ar");

  return (
    <div data-gt-premium-discovery>
      <section className="gt-surface-section gt-surface-ice py-3" data-gt-interest-zone>
        <div className="mb-2.5 flex items-end justify-between gap-3 px-3">
          <div>
            <span className="text-[8px] font-black tracking-[.14em] text-[#1769e0]">
              GARHY DISCOVERY
            </span>
            <h2 className="mt-0.5 text-[15px] font-black text-foreground md:text-xl">
              {arabic ? "تسوق حسب طلبك" : "Shop by your interests"}
            </h2>
          </div>
          <span className="text-[8px] font-bold text-muted-foreground">
            {arabic ? "حركة هادئة · سحب مرن" : "Slow motion · flexible swipe"}
          </span>
        </div>
        <InterestRail locale={locale} />
      </section>

      <section className="gt-surface-section gt-surface-electric py-3" data-gt-campaign-zone>
        <div className="mb-2.5 px-3">
          <span className="text-[8px] font-black tracking-[.14em] text-cyan-200">GT CAMPAIGNS</span>
          <h2 className="mt-0.5 text-[15px] font-black text-white md:text-xl">
            {arabic ? "اكتشف مناطق المتجر" : "Discover marketplace zones"}
          </h2>
        </div>
        <CampaignRail arabic={arabic} />
      </section>

      <ProductMotionRail products={products} arabic={arabic} />
    </div>
  );
}
