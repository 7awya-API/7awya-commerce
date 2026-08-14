import { Link } from "@tanstack/react-router";
import { ArrowUpRight, LayoutGrid } from "lucide-react";

import { useLanguage } from "@/hooks/use-language";
import type { CatalogCategory } from "@/lib/api/catalog.functions";

export function Categories({ categories }: { categories: CatalogCategory[] }) {
  const { lang } = useLanguage();

  return (
    <section
      aria-labelledby="gt-categories-title"
      className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8"
    >
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-brand">
            {lang === "ar" ? "اكتشف" : "Discover"}
          </p>
          <h2 id="gt-categories-title" className="mt-2 font-display text-2xl font-bold sm:text-3xl">
            {lang === "ar" ? "تصفح الأقسام" : "Browse categories"}
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
            {lang === "ar"
              ? "الأقسام هنا تأتي مباشرة من كتالوج WooCommerce ولا يتم إنشاء أقسام وهمية."
              : "These categories come directly from the WooCommerce catalog; no placeholder catalog is fabricated."}
          </p>
        </div>
        <Link
          to="/catalog"
          className="inline-flex min-h-11 shrink-0 items-center rounded-full px-3 text-sm font-semibold text-brand hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold"
        >
          {lang === "ar" ? "عرض الكل" : "View all"}
        </Link>
      </div>

      {categories.length > 0 ? (
        <div className="grid auto-cols-[minmax(156px,72vw)] grid-flow-col gap-3 overflow-x-auto pb-3 [scrollbar-width:none] snap-x snap-mandatory [&::-webkit-scrollbar]:hidden md:auto-cols-auto md:grid-flow-row md:grid-cols-3 md:overflow-visible md:pb-0 lg:grid-cols-5">
          {categories.slice(0, 10).map((category) => {
            const label = lang === "ar" ? category.name_ar : category.name_en;
            const initial = label.trim().charAt(0).toLocaleUpperCase(lang === "ar" ? "ar" : "en");

            return (
              <Link
                key={category.id}
                to="/catalog/$category"
                params={{ category: category.slug }}
                className="group relative min-h-44 snap-start overflow-hidden rounded-3xl border border-hairline bg-card p-5 shadow-soft transition-[transform,box-shadow,border-color] hover:-translate-y-1 hover:border-gold/45 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-background motion-reduce:transform-none"
              >
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-gold/25 bg-brand-soft text-2xl font-black text-brand shadow-inner" aria-hidden>
                  {initial || <LayoutGrid className="h-6 w-6" />}
                </div>
                <p className="mt-8 line-clamp-2 font-display text-base font-bold leading-snug">{label}</p>
                <ArrowUpRight
                  className="absolute end-5 top-5 h-4 w-4 text-muted-foreground transition-colors group-hover:text-gold"
                  aria-hidden
                />
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-hairline bg-surface px-6 py-10 text-center">
          <LayoutGrid className="mx-auto h-7 w-7 text-gold" aria-hidden />
          <p className="mt-3 font-semibold">
            {lang === "ar" ? "لا توجد أقسام منشورة حاليًا" : "No published categories yet"}
          </p>
          <p className="mx-auto mt-1 max-w-lg text-sm text-muted-foreground">
            {lang === "ar"
              ? "ستظهر بطاقات الأقسام تلقائيًا بعد نشر أقسام ومنتجات WooCommerce."
              : "Category cards will appear automatically after WooCommerce categories and products are published."}
          </p>
        </div>
      )}
    </section>
  );
}
