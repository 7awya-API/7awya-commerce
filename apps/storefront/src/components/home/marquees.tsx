import { motion, useReducedMotion } from "framer-motion";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogBrand, CatalogCategory } from "@/lib/api/catalog.functions";

function MarqueeRow({
  items,
  reverse,
  label,
}: {
  items: string[];
  reverse?: boolean;
  label: string;
}) {
  const reduceMotion = useReducedMotion();

  if (items.length === 0) return null;

  if (reduceMotion) {
    return (
      <div
        className="flex snap-x gap-3 overflow-x-auto px-4 py-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        aria-label={label}
      >
        {items.map((item) => (
          <span
            key={item}
            dir="auto"
            className="shrink-0 snap-start rounded-full border border-gold/20 bg-card px-5 py-2 text-sm font-semibold text-foreground shadow-soft"
          >
            {item}
          </span>
        ))}
      </div>
    );
  }

  return (
    <div className="overflow-hidden" aria-label={label} role="group" dir="ltr">
      <motion.div
        className="flex w-max will-change-transform"
        animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ duration: 34, ease: "linear", repeat: Infinity }}
      >
        {[0, 1].map((copy) => (
          <div
            key={copy}
            aria-hidden={copy === 1 ? "true" : undefined}
            className="flex shrink-0 items-center gap-3 pe-3"
          >
            {items.map((item) => (
              <span
                key={`${copy}-${item}`}
                dir="auto"
                className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-gold/20 bg-card px-5 py-2 text-sm font-semibold text-foreground shadow-soft"
              >
                {item}
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}

export function Marquees({
  categories,
  brands,
}: {
  categories: CatalogCategory[];
  brands: CatalogBrand[];
}) {
  const { lang } = useLanguage();
  const categoryItems = categories
    .slice(0, 10)
    .map((category) => (lang === "ar" ? category.name_ar : category.name_en))
    .filter(Boolean);
  const brandItems = brands
    .slice(0, 10)
    .map((brand) => brand.name)
    .filter(Boolean);

  if (categoryItems.length === 0 && brandItems.length === 0) return null;

  return (
    <section
      aria-label={lang === "ar" ? "الأقسام والعلامات التجارية" : "Categories and brands"}
      className="border-y border-hairline bg-surface/55 py-4"
    >
      <div className="space-y-3">
        <MarqueeRow
          items={categoryItems}
          reverse={lang === "ar"}
          label={lang === "ar" ? "الأقسام" : "Categories"}
        />
        <MarqueeRow
          items={brandItems}
          reverse={lang !== "ar"}
          label={lang === "ar" ? "العلامات التجارية" : "Brands"}
        />
      </div>
    </section>
  );
}
