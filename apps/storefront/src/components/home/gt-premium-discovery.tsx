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
import { useEffect, useRef, type CSSProperties } from "react";

import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience, type MarketCategoryKey } from "@/lib/commerce/market-experience";
import { CATEGORY_VISUAL_ASSETS } from "@/lib/commerce/category-visuals";
import "@/gt-surface-system.css";

type InterestCard = {
  key: MarketCategoryKey;
  slug: string;
  Icon: LucideIcon;
  zone: "commerce" | "agro" | "automotive";
};

const INTERESTS: readonly InterestCard[] = [
  { key: "computers", slug: "electronics", Icon: MonitorSmartphone, zone: "commerce" },
  { key: "kitchen", slug: "home-kitchen", Icon: Home, zone: "commerce" },
  { key: "fashion", slug: "women-fashion", Icon: Shirt, zone: "commerce" },
  { key: "beauty", slug: "beauty", Icon: Sparkles, zone: "commerce" },
  { key: "agriculturalSeeds", slug: "agricultural-seeds", Icon: Leaf, zone: "agro" },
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
  const interacting = useRef(false);
  const reducedMotion = useRef(false);
  const visible = useRef(false);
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
    let position = node.scrollLeft;
    let lastAppliedScrollLeft = node.scrollLeft;

    const cycleWidth = () => firstCopy.getBoundingClientRect().width;
    const initialize = () => {
      const cycle = cycleWidth();
      if (cycle <= 0) return false;
      if (reverse && node.scrollLeft < cycle * 0.25) node.scrollLeft = cycle;
      position = node.scrollLeft;
      lastAppliedScrollLeft = node.scrollLeft;
      node.dataset.railMotionState = paused.current ? "paused" : "running";
      node.dataset.railLoopCount = String(loopCount);
      return true;
    };

    const tick = (now: number) => {
      if (!visible.current) {
        frame = 0;
        return;
      }

      const elapsed = Math.min(now - last, 48);
      last = now;
      const actualScrollLeft = node.scrollLeft;
      if (Math.abs(actualScrollLeft - lastAppliedScrollLeft) > 0.5) position = actualScrollLeft;
      const cycle = cycleWidth();

      if (paused.current) {
        position = actualScrollLeft;
        lastAppliedScrollLeft = actualScrollLeft;
      } else if (cycle > 0) {
        position += (elapsed / 1000) * speedPxPerSecond * (reverse ? -1 : 1);
        let wrapped = false;
        while (position >= cycle) {
          position -= cycle;
          wrapped = true;
        }
        while (position < 0) {
          position += cycle;
          wrapped = true;
        }
        node.scrollLeft = position;
        lastAppliedScrollLeft = node.scrollLeft;
        if (wrapped) {
          loopCount += 1;
          node.dataset.railLoopCount = String(loopCount);
        }
      }
      frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (!visible.current || frame) return;
      last = performance.now();
      initialize();
      frame = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      if (!frame) return;
      window.cancelAnimationFrame(frame);
      frame = 0;
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        visible.current = Boolean(entry?.isIntersecting);
        if (visible.current) start();
        else {
          node.dataset.railMotionState = "offscreen";
          stop();
        }
      },
      { rootMargin: "180px 0px", threshold: 0.01 },
    );
    observer.observe(node);

    const onVisibilityChange = () => {
      if (document.hidden) {
        stop();
        return;
      }
      if (visible.current) start();
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibilityChange);
      stop();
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
    if (reducedMotion.current || interacting.current) return;
    if (resumeTimer.current !== null) window.clearTimeout(resumeTimer.current);
    if (ref.current) ref.current.dataset.railMotionState = "resuming";
    resumeTimer.current = window.setTimeout(() => {
      if (interacting.current) return;
      paused.current = false;
      if (ref.current) ref.current.dataset.railMotionState = "running";
    }, delay);
  };

  const beginInteraction = () => {
    interacting.current = true;
    pause();
  };

  const endInteraction = (delay: number) => {
    interacting.current = false;
    resume(delay);
  };

  return {
    ref,
    copyRef,
    handlers: {
      onPointerDown: beginInteraction,
      onPointerUp: () => endInteraction(1100),
      onPointerCancel: () => endInteraction(650),
      onScroll: () => {
        if (paused.current && !interacting.current) resume(1200);
      },
      onWheel: () => {
        pause();
        resume(1100);
      },
      onFocusCapture: beginInteraction,
      onBlurCapture: () => endInteraction(450),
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
      style={{ touchAction: "auto" }}
      data-continuous-interest-rail
      data-page-scroll-safe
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
                style={
                  {
                    "--gt-category-scene": `url("${CATEGORY_VISUAL_ASSETS[key]}")`,
                  } as CSSProperties
                }
                className="gt-interest-card group flex flex-col items-center justify-center rounded-[22px] border border-orange-100/70 px-2 text-center text-white shadow-[0_14px_32px_-28px_rgba(23,19,16,.8)] transition-transform active:scale-[.975]"
              >
                <span className="grid h-12 w-12 place-items-center rounded-[17px] border border-white/90 bg-white/80 text-[#2b784d] shadow-sm">
                  <Icon className="h-5 w-5" strokeWidth={1.8} aria-hidden />
                </span>
                <strong className="mt-2 line-clamp-2 min-h-9 text-[10px] font-black leading-[1.125rem]">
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
      visual: "internationalProducts" as MarketCategoryKey,
      Icon: Globe2,
      titleAr: "اكتشف HΛW¥Λ STORE",
      titleEn: "Discover HΛW¥Λ STORE",
      bodyAr: "تصفح الأقسام والمنتجات المتاحة من واجهة واحدة سريعة وواضحة.",
      bodyEn: "Browse available categories and products through one fast, clear storefront.",
    },
    {
      key: "agro",
      visual: "agriculturalMachinery" as MarketCategoryKey,
      Icon: Leaf,
      titleAr: "منطقة الزراعة والري",
      titleEn: "Agriculture & irrigation",
      bodyAr: "بذور ومبيدات وآلات ومعدات ري تظهر حسب الكتالوج الفعلي.",
      bodyEn: "Seeds, crop protection, machinery and irrigation based on the live catalog.",
    },
    {
      key: "automotive",
      visual: "automotive" as MarketCategoryKey,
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
      style={{ touchAction: "auto" }}
      data-continuous-campaign-rail
      data-page-scroll-safe
      data-auto-scroll-speed="20"
      data-rail-direction={rail.direction}
      data-rail-motion-state="initializing"
      aria-label={arabic ? "مناطق HΛW¥Λ STORE" : "HΛW¥Λ STORE marketplace zones"}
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
              ({ key, visual, Icon, titleAr, titleEn, bodyAr, bodyEn }, campaignIndex) => (
                <Link
                  key={`${copy}-${campaignIndex}-${key}`}
                  to="/catalog"
                  dir={arabic ? "rtl" : "ltr"}
                  aria-hidden={copy === 1 || campaignIndex >= campaigns.length ? true : undefined}
                  tabIndex={copy === 1 || campaignIndex >= campaigns.length ? -1 : undefined}
                  data-arrowless-card
                  data-campaign={key}
                  data-campaign-visual={visual}
                  style={
                    {
                      "--gt-category-scene": `url("${CATEGORY_VISUAL_ASSETS[visual]}")`,
                    } as CSSProperties
                  }
                  className="gt-campaign-card relative flex flex-col justify-between overflow-hidden rounded-[24px] border border-white/15 p-4 text-white shadow-[0_20px_44px_-32px_rgba(3,14,35,.9)]"
                >
                  <span className="relative z-10 grid h-10 w-10 place-items-center rounded-[14px] border border-white/15 bg-white/10 backdrop-blur-sm">
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  <span className="relative z-10 min-w-0">
                    <strong className="line-clamp-2 block min-h-10 text-[14px] font-black leading-5 md:text-base">
                      {arabic ? titleAr : titleEn}
                    </strong>
                    <span className="mt-1 block max-w-[235px] text-[10px] font-medium leading-[1.15rem] text-white/80 md:text-[11px]">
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

export function GTPremiumDiscovery() {
  const { locale } = useLanguage();
  const arabic = locale.startsWith("ar");

  return (
    <div data-gt-premium-discovery>
      <section className="gt-surface-section gt-surface-ice py-4 sm:py-5" data-gt-interest-zone>
        <div className="mx-auto mb-3 flex w-full max-w-7xl items-start justify-between gap-3 px-4 sm:items-end sm:px-6 lg:px-8">
          <div className="min-w-0">
            <span className="text-[9px] font-black tracking-[.14em] text-[#2b784d]">
              SUPER DISCOVERY
            </span>
            <h2 className="mt-1 text-[16px] font-black leading-tight text-foreground sm:text-lg md:text-xl">
              {arabic ? "تسوق حسب طلبك" : "Shop by your interests"}
            </h2>
          </div>
          <span className="max-w-[44%] shrink-0 text-end text-[9px] font-bold leading-4 text-muted-foreground sm:max-w-none sm:text-[10px]">
            {arabic ? "حركة هادئة · سحب مرن" : "Slow motion · flexible swipe"}
          </span>
        </div>
        <InterestRail locale={locale} />
      </section>

      <section
        className="gt-surface-section gt-surface-electric py-4 sm:py-5"
        data-gt-campaign-zone
      >
        <div className="mx-auto mb-3 w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="text-[9px] font-black tracking-[.14em] text-orange-200">
            SUPER CAMPAIGNS
          </span>
          <h2 className="mt-1 text-[16px] font-black leading-tight text-white sm:text-lg md:text-xl">
            {arabic ? "اكتشف مناطق المتجر" : "Discover marketplace zones"}
          </h2>
        </div>
        <CampaignRail arabic={arabic} />
      </section>
    </div>
  );
}
