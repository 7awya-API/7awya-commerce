import { Link } from "@tanstack/react-router";
import {
  ArrowUpRight,
  Baby,
  Boxes,
  CarFront,
  Code2,
  Gamepad2,
  Headphones,
  Laptop,
  PackageCheck,
  Shirt,
  Smartphone,
  Truck,
  type LucideIcon,
} from "lucide-react";

import { useLanguage } from "@/hooks/use-language";
import type { CatalogCategory } from "@/lib/api/catalog.functions";
import { getMarketExperience } from "@/lib/commerce/market-experience";

function categoryIcon(slug: string): LucideIcon {
  const value = slug.toLowerCase();
  if (/(phone|mobile|apple)/.test(value)) return Smartphone;
  if (/(game|gaming)/.test(value)) return Gamepad2;
  if (/(computer|laptop|pc)/.test(value)) return Laptop;
  if (/(headphone|audio|accessor|gear)/.test(value)) return Headphones;
  if (/(fashion|women|men|lingerie|clothes|apparel)/.test(value)) return Shirt;
  if (/(baby|kid)/.test(value)) return Baby;
  if (/(car|auto|heavy)/.test(value)) return CarFront;
  if (/(ship|delivery)/.test(value)) return Truck;
  if (/(dev|code|api|program)/.test(value)) return Code2;
  if (/(track|order|package)/.test(value)) return PackageCheck;
  return Boxes;
}

export function Categories({ categories }: { categories: CatalogCategory[] }) {
  const { lang, locale } = useLanguage();
  const copy = getMarketExperience(locale);
  if (!categories.length) return null;

  return (
    <section
      aria-label={copy.universe.title}
      className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8"
    >
      <div className="mb-5 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-brand">
            {copy.universe.eyebrow}
          </p>
          <h2 className="mt-2 font-display text-2xl font-black sm:text-3xl">
            {copy.universe.title}
          </h2>
        </div>
        <Link to="/catalog" className="text-sm font-bold text-brand hover:underline">
          {copy.universe.viewAll}
        </Link>
      </div>

      <div className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 sm:grid sm:grid-cols-4 sm:overflow-visible lg:grid-cols-6 xl:grid-cols-8">
        {categories.map((category) => {
          const label = lang === "ar" ? category.name_ar : category.name_en;
          const Icon = categoryIcon(category.slug);

          return (
            <Link
              key={category.id}
              to="/catalog/$category"
              params={{ category: category.slug }}
              className="group relative min-w-[112px] snap-start overflow-hidden rounded-[20px] border border-brand/10 bg-card p-3.5 text-center shadow-[0_10px_28px_-24px_rgba(22,91,255,.42)] transition-[transform,box-shadow,border-color] hover:-translate-y-1 hover:border-brand/35 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/35 motion-reduce:transform-none sm:min-w-0"
            >
              <div className="gt-metallic-ring mx-auto grid h-14 w-14 place-items-center text-brand">
                <Icon className="h-6 w-6" aria-hidden />
              </div>
              <p className="mt-3 line-clamp-2 min-h-9 text-xs font-extrabold leading-5 text-foreground">
                {label}
              </p>
              <ArrowUpRight
                className="absolute end-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground/50 transition-colors group-hover:text-brand rtl:-rotate-90"
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
