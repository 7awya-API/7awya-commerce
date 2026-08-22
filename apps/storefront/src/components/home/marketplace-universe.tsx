import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Baby,
  BookOpen,
  Briefcase,
  Camera,
  Car,
  Clock3,
  Dumbbell,
  Factory,
  Gamepad2,
  Globe2,
  Headphones,
  Heart,
  Home,
  Laptop,
  Package,
  Plane,
  Puzzle,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Store,
  Tablet,
  Tv,
  Utensils,
  Watch,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import {
  getMarketExperience,
  MARKET_CATEGORY_KEYS,
  type MarketCategoryKey,
} from "@/lib/commerce/market-experience";
import { cn } from "@/lib/utils";

const CATEGORY_ICONS: Record<MarketCategoryKey, LucideIcon> = {
  phones: Smartphone,
  computers: Laptop,
  tablets: Tablet,
  tv: Tv,
  gaming: Gamepad2,
  audio: Headphones,
  cameras: Camera,
  wearables: Watch,
  appliances: Home,
  kitchen: Utensils,
  home: Home,
  fashion: Shirt,
  shoes: ShoppingBag,
  beauty: Heart,
  perfumes: Sparkles,
  watches: Clock3,
  grocery: ShoppingCart,
  baby: Baby,
  toys: Puzzle,
  sports: Dumbbell,
  automotive: Car,
  tools: Wrench,
  office: Briefcase,
  books: BookOpen,
  travel: Plane,
  apparelManufacturing: Factory,
  localProducts: Store,
  internationalProducts: Globe2,
};

export function MarketplaceUniverse() {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
      data-marketplace-universe
    >
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-[#1769e0]">
            {copy.universe.eyebrow}
          </p>
          <h2 className="mt-1.5 text-xl font-black tracking-tight text-foreground sm:text-2xl">
            {copy.universe.title}
          </h2>
          <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
            {copy.universe.subtitle}
          </p>
        </div>
        <Link
          to="/catalog"
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full border border-blue-100 bg-white px-3 text-[10px] font-black text-[#1769e0] shadow-sm transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
        >
          {copy.universe.viewAll}
          <ArrowUpRight className="h-3 w-3 rtl:-rotate-90" aria-hidden />
        </Link>
      </div>

      <div className="grid grid-cols-4 gap-2 lg:grid-cols-7">
        {MARKET_CATEGORY_KEYS.map((key, index) => {
          const Icon = CATEGORY_ICONS[key] ?? Package;
          const manufacturing = key === "apparelManufacturing";
          const global = key === "internationalProducts";

          return (
            <Link
              key={key}
              to="/catalog"
              className={cn(
                "group relative flex min-h-[82px] items-center gap-2.5 overflow-hidden rounded-[16px] border border-neutral-100 bg-white p-2.5 shadow-[0_8px_22px_-22px_rgba(15,23,42,.5)] transition-[transform,box-shadow,border-color] hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-[0_14px_30px_-24px_rgba(23,105,224,.65)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30 motion-reduce:transform-none lg:flex-col lg:items-start",
                manufacturing && "border-blue-200 bg-blue-50/55",
                global && "border-sky-100 bg-sky-50/45",
              )}
              aria-label={copy.universe.labels[key]}
              data-marketplace-category={key}
            >
              <span
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-blue-100 bg-[#f3f7ff] text-[#1769e0] transition-transform duration-300 group-hover:scale-105",
                  manufacturing && "bg-white text-[#1769e0]",
                  global && "bg-white text-sky-700",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </span>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-[10px] font-extrabold leading-4 text-neutral-900 sm:text-[11px]">
                  {copy.universe.labels[key]}
                </p>
                <span className="mt-0.5 block text-[8px] font-bold tabular-nums text-neutral-700">
                  {String(index + 1).padStart(2, "0")}
                </span>
              </div>

              {manufacturing ? (
                <span className="absolute end-2 top-2 rounded-full bg-[#1769e0] px-1.5 py-0.5 text-[6px] font-black text-white">
                  GT
                </span>
              ) : null}
            </Link>
          );
        })}
      </div>
    </section>
  );
}
