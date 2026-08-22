import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, MoveHorizontal } from "lucide-react";
import { MobileReferenceProductCard } from "@/components/commerce/mobile-reference-product-card";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogProduct } from "@/lib/api/catalog.functions";

export function MobileReferenceRail({
  titleAr,
  titleEn,
  products,
  slow = true,
}: {
  titleAr: string;
  titleEn: string;
  products: CatalogProduct[];
  slow?: boolean;
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const reducedMotion = useReducedMotion();
  const Arrow = arabic ? ChevronLeft : ChevronRight;
  if (!products.length) return null;

  return (
    <section className="bg-white py-3" data-reference-commerce-rail>
      <div className="mb-2.5 flex items-center justify-between gap-2 px-3">
        <h2 className="min-w-0 text-[15px] font-black text-neutral-950">
          {arabic ? titleAr : titleEn}
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1 text-[9px] font-semibold text-neutral-400 min-[360px]:inline-flex">
            <MoveHorizontal className="h-3 w-3" aria-hidden />
            {arabic ? "اسحب للتصفح" : "Swipe to browse"}
          </span>
          <Link
            to="/catalog"
            className="inline-flex items-center gap-0.5 rounded-full px-1 py-1 text-[11px] font-bold text-[#1769e0] transition-colors active:bg-blue-50"
          >
            {arabic ? "عرض الكل" : "View all"}
            <Arrow className="h-3 w-3" aria-hidden />
          </Link>
        </div>
      </div>

      <div
        className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain scroll-smooth px-3 pb-1 touch-pan-x"
        dir={arabic ? "rtl" : "ltr"}
        data-reference-commerce-rail-track
        aria-label={arabic ? `تصفح ${titleAr}` : `Browse ${titleEn}`}
      >
        {products.slice(0, 10).map((product, index) => (
          <motion.div
            key={product.id}
            className="shrink-0 snap-start"
            initial={
              reducedMotion
                ? false
                : {
                    opacity: 0.82,
                    y: 8,
                    scale: 0.985,
                  }
            }
            whileInView={{ opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    duration: slow ? 0.34 : 0.24,
                    delay: Math.min(index * 0.025, 0.16),
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
          >
            <MobileReferenceProductCard product={product} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
