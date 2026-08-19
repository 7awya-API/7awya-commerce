import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Boxes } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogCategory } from "@/lib/api/catalog.functions";
import { getMarketExperience } from "@/lib/commerce/market-experience";

export function Categories({ categories }: { categories: CatalogCategory[] }) {
  const { lang, locale } = useLanguage();
  const copy = getMarketExperience(locale);
  if (!categories.length) return null;

  return (
    <section
      aria-label={copy.universe.title}
      className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold">
            {copy.universe.eyebrow}
          </p>
          <h2 className="mt-2 font-display text-2xl font-black sm:text-3xl">
            {copy.universe.title}
          </h2>
        </div>
        <Link to="/catalog" className="text-sm font-bold text-gold hover:underline">
          {copy.universe.viewAll}
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {categories.map((category) => {
          const label = lang === "ar" ? category.name_ar : category.name_en;

          return (
            <Link
              key={category.id}
              to="/catalog/$category"
              params={{ category: category.slug }}
              className="group relative overflow-hidden rounded-2xl border border-hairline bg-card p-5 shadow-sm transition-[transform,box-shadow,border-color] hover:-translate-y-1 hover:border-gold/40 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40 motion-reduce:transform-none"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gold/10 text-gold">
                <Boxes className="h-5 w-5" aria-hidden />
              </div>
              <p className="mt-7 line-clamp-2 font-display text-sm font-extrabold sm:text-base">
                {label}
              </p>
              <ArrowUpRight
                className="absolute end-4 top-4 h-4 w-4 text-muted-foreground transition-colors group-hover:text-gold rtl:-rotate-90"
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
