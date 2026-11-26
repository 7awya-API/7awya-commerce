import { Link } from "@tanstack/react-router";
import {
  Baby,
  BookOpen,
  Briefcase,
  Camera,
  Car,
  Clock3,
  Droplets,
  Dumbbell,
  Factory,
  Gamepad2,
  Globe2,
  Headphones,
  Heart,
  Home,
  Laptop,
  Leaf,
  Package,
  Plane,
  Puzzle,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Store,
  Shield,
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
  agriculturalSeeds: Leaf,
  agriculturalPesticides: Shield,
  agriculturalMachinery: Wrench,
  irrigationEquipment: Droplets,
  automotive: Car,
  automotiveParts: Wrench,
  tools: Wrench,
  office: Briefcase,
  books: BookOpen,
  travel: Plane,
  apparelManufacturing: Factory,
  localProducts: Store,
  internationalProducts: Globe2,
};

function marketplaceArtwork(key: MarketCategoryKey): string {
  if (key.startsWith("agricultural") || key === "irrigationEquipment") return "/assets/categories/agriculture.svg";
  if (key === "automotive" || key === "automotiveParts") return "/assets/categories/automotive.svg";
  if (["beauty", "perfumes"].includes(key)) return "/assets/categories/beauty-care.svg";
  if (["fashion", "shoes", "apparelManufacturing"].includes(key)) return "/assets/categories/fashion.svg";
  if (["home", "appliances", "kitchen", "baby"].includes(key)) return "/assets/categories/home-kitchen.svg";
  if (["sports", "toys", "watches"].includes(key)) return "/assets/categories/sports-games.svg";
  return "/assets/categories/electronics.svg";
}

export function MarketplaceUniverse() {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);

  return (
    <section
      className="gt-surface-section gt-surface-commerce mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-6 lg:px-8"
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
          className="inline-flex h-9 shrink-0 items-center justify-center rounded-full border border-border bg-card px-3 text-[10px] font-black text-brand shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30"
        >
          {copy.universe.viewAll}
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
              data-arrowless-card
              style={{
                backgroundImage: `linear-gradient(145deg, rgba(255,255,255,.94), rgba(255,255,255,.83)), url("${marketplaceArtwork(key)}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
              className={cn(
                "group relative flex min-h-[82px] items-center gap-2.5 overflow-hidden rounded-[16px] border border-border bg-card bg-cover bg-center p-2.5 shadow-[0_8px_22px_-22px_rgba(15,23,42,.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 lg:flex-col lg:items-start",
                manufacturing && "border-brand/25 bg-brand-soft/55",
                global && "border-cyan-accent/20 bg-surface",
              )}
              aria-label={copy.universe.labels[key]}
              data-marketplace-category={key}
            >
              <span
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center rounded-xl border border-border bg-brand-soft text-brand",
                  manufacturing && "bg-card text-brand",
                  global && "bg-card text-cyan-accent",
                )}
              >
                <Icon className="h-4 w-4" aria-hidden />
              </span>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-[10px] font-extrabold leading-4 text-foreground sm:text-[11px]">
                  {copy.universe.labels[key]}
                </p>
                <span className="mt-0.5 block text-[8px] font-bold tabular-nums text-muted-foreground">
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
