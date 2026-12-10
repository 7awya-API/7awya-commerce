import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { Car, Droplets, Leaf, Shield, Wrench, type LucideIcon } from "lucide-react";

import { useLanguage } from "@/hooks/use-language";
import { GROWTH_CATEGORIES } from "@/lib/commerce/growth-categories";
import { CATEGORY_VISUAL_ASSETS } from "@/lib/commerce/category-visuals";
import type { MarketCategoryKey } from "@/lib/commerce/market-experience";
import "@/gt-surface-system.css";

type ZoneCard = {
  slug: string;
  ar: string;
  en: string;
  descriptionAr: string;
  descriptionEn: string;
  Icon: LucideIcon;
  visual: MarketCategoryKey;
};

const ICONS: Record<string, LucideIcon> = {
  agriculturalSeeds: Leaf,
  agriculturalPesticides: Shield,
  agriculturalMachinery: Wrench,
  irrigationEquipment: Droplets,
  automotiveParts: Wrench,
};

const AUTOMOTIVE_CARDS: readonly ZoneCard[] = [
  {
    slug: "automotive",
    ar: "السيارات",
    en: "Cars",
    descriptionAr: "تصفح المركبات والمنتجات المرتبطة بها عندما تتوفر في الكتالوج.",
    descriptionEn: "Browse vehicles and related products when available in the catalog.",
    Icon: Car,
    visual: "automotive",
  },
  {
    slug: "automotive-parts",
    ar: "قطع غيار السيارات",
    en: "Automotive parts",
    descriptionAr: "المصنع أو مصدر التوريد يظهر فقط عندما تكون بياناته موثقة في المنتج.",
    descriptionEn: "Manufacturer or source appears only when verified in product data.",
    Icon: Wrench,
    visual: "automotiveParts",
  },
] as const;

function Zone({
  titleAr,
  titleEn,
  eyebrow,
  cards,
  surfaceClass,
}: {
  titleAr: string;
  titleEn: string;
  eyebrow: string;
  cards: readonly ZoneCard[];
  surfaceClass: string;
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";

  return (
    <section className={`gt-surface-section ${surfaceClass} px-3 py-4 md:rounded-[28px] md:px-5`}>
      <div className="mb-3">
        <span className="text-[8px] font-black tracking-[.14em] text-[#2b784d]">{eyebrow}</span>
        <h2 className="mt-1 text-[15px] font-black text-foreground md:text-xl">
          {arabic ? titleAr : titleEn}
        </h2>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        {cards.map(({ slug, ar, en, descriptionAr, descriptionEn, Icon, visual }) => (
          <Link
            key={slug}
            to="/catalog/$category"
            params={{ category: slug }}
            data-arrowless-card
            data-growth-category-card={slug}
            style={
              { "--gt-category-scene": `url("${CATEGORY_VISUAL_ASSETS[visual]}")` } as CSSProperties
            }
            className="gt-surface-glass group flex min-h-[132px] flex-col justify-between overflow-hidden rounded-[20px] border border-border bg-card/80 p-3 text-start shadow-[0_16px_34px_-30px_rgba(15,43,91,.75)] transition-transform active:scale-[.985]"
          >
            <span className="grid h-10 w-10 place-items-center rounded-[14px] border border-border bg-card text-brand shadow-sm">
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <span>
              <strong className="block line-clamp-2 min-h-8 text-[11px] font-black leading-4 text-foreground">
                {arabic ? ar : en}
              </strong>
              <span className="mt-1 block line-clamp-2 min-h-8 text-[8px] font-medium leading-4 text-muted-foreground">
                {arabic ? descriptionAr : descriptionEn}
              </span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function GTGrowthCategoryZones() {
  const agroCards: ZoneCard[] = GROWTH_CATEGORIES.filter(
    (category) => category.zone === "agro",
  ).map((category) => ({
    slug: category.slug,
    ar: category.ar,
    en: category.en,
    descriptionAr: category.descriptionAr,
    descriptionEn: category.descriptionEn,
    Icon: ICONS[category.key] ?? Leaf,
    visual: category.key,
  }));

  return (
    <div className="space-y-3" data-gt-growth-category-zones>
      <Zone
        eyebrow="GT AGRO"
        titleAr="الزراعة والري"
        titleEn="Agriculture & irrigation"
        cards={agroCards}
        surfaceClass="gt-surface-agro"
      />
      <Zone
        eyebrow="GT AUTOMOTIVE"
        titleAr="السيارات وقطع الغيار"
        titleEn="Cars & automotive parts"
        cards={AUTOMOTIVE_CARDS}
        surfaceClass="gt-surface-automotive"
      />
    </div>
  );
}
