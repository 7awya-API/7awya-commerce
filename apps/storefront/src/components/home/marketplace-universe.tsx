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
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-3xl">
          <p className="text-[10px] font-black uppercase tracking-[0.22em] text-gold">
            {copy.universe.eyebrow}
          </p>
          <h2 className="mt-2 font-display text-2xl font-black tracking-tight sm:text-3xl">
            {copy.universe.title}
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            {copy.universe.subtitle}
          </p>
        </div>
        <Link
          to="/catalog"
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-start rounded-full border border-hairline bg-background px-4 text-xs font-extrabold shadow-sm transition-all hover:-translate-y-px hover:border-gold/40 hover:shadow-md sm:self-auto"
        >
          {copy.universe.viewAll}
          <ArrowUpRight className="h-3.5 w-3.5 rtl:-rotate-90" aria-hidden />
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 sm:gap-3 lg:grid-cols-7">
        {MARKET_CATEGORY_KEYS.map((key, index) => {
          const Icon = CATEGORY_ICONS[key] ?? Package;
          const manufacturing = key === "apparelManufacturing";
          const global = key === "internationalProducts";

          return (
            <Link
              key={key}
              to="/catalog"
              className={cn(
                "group relative min-h-28 overflow-hidden rounded-2xl border border-hairline bg-card p-3.5 shadow-sm transition-[transform,box-shadow,border-color,background-color] hover:-translate-y-1 hover:border-gold/35 hover:bg-surface/40 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 motion-reduce:transform-none",
                manufacturing && "border-gold/30 bg-gold/[0.045] sm:col-span-2 lg:col-span-2",
                global && "border-brand/20 bg-brand/[0.035]",
              )}
              aria-label={copy.universe.labels[key]}
            >
              <span
                className={cn(
                  "grid h-9 w-9 place-items-center rounded-xl border border-hairline bg-surface text-foreground shadow-sm transition-transform duration-300 group-hover:scale-105",
                  manufacturing && "border-gold/25 bg-gold/10 text-gold",
                  global && "border-brand/20 bg-brand-soft text-brand",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </span>

              {manufacturing && (
                <span className="absolute end-3 top-3 rounded-full border border-gold/25 bg-gold/10 px-2 py-0.5 text-[8px] font-black tracking-[0.13em] text-blue-800 dark:text-blue-200">
                  {copy.universe.manufacturingBadge}
                </span>
              )}

              <p className="mt-4 line-clamp-2 text-xs font-extrabold leading-5 sm:text-[13px]">
                {copy.universe.labels[key]}
              </p>
              <span className="absolute bottom-2.5 end-3 text-[9px] font-black tabular-nums text-muted-foreground">
                {String(index + 1).padStart(2, "0")}
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
