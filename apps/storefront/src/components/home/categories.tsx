import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Boxes, PackageOpen } from "lucide-react";

import { useLanguage } from "@/hooks/use-language";
import type { CatalogCategory } from "@/lib/api/catalog.functions";

export function Categories({ categories }: { categories: CatalogCategory[] }) {
  const { lang } = useLanguage();

  // Categories originate in Supabase. When the catalog has not been populated,
  // intentionally omit this merchandising band instead of presenting fictional
  // inventory or broken image placeholders.
  if (!categories.length) return null;

  return (
    <section
      aria-label={lang === "ar" ? "فئات المنتجات" : "Product categories"}
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            {lang === "ar" ? "اكتشف" : "Discover"}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {lang === "ar" ? "تسوّق حسب الفئة" : "Shop by category"}
          </h2>
        </div>
        <Link to="/catalog" className="text-sm font-semibold text-brand hover:underline">
          {lang === "ar" ? "عرض الكل" : "View all"}
        </Link>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {categories.map((category, index) => {
          const label = lang === "ar" ? category.name_ar : category.name_en;
          const Icon = index % 2 === 0 ? Boxes : PackageOpen;

          return (
            <Link
              key={category.id}
              to="/catalog/$category"
              params={{ category: category.slug }}
              className="group relative overflow-hidden rounded-3xl border border-hairline bg-card p-5 shadow-soft transition-[transform,box-shadow,border-color] hover:-translate-y-1 hover:border-brand/35 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-soft text-brand">
                <Icon className="h-5 w-5" aria-hidden />
              </div>
              <p className="mt-8 line-clamp-2 font-display text-base font-bold">{label}</p>
              <ArrowUpRight
                className="absolute end-5 top-5 h-4 w-4 text-muted-foreground transition-colors group-hover:text-brand"
                aria-hidden
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
