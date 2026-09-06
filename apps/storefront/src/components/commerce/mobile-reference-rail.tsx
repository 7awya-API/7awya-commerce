import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { MoveHorizontal } from "lucide-react";
import { MobileReferenceProductCard } from "@/components/commerce/mobile-reference-product-card";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogProduct } from "@/lib/api/catalog.functions";
import "@/mobile-touch-scroll.css";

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
  if (!products.length) return null;

  return (
    <section className="bg-white py-3" data-reference-commerce-rail>
      <div className="mb-2.5 flex items-center justify-between gap-2 px-3">
        <h2 className="min-w-0 text-[15px] font-black leading-5 text-neutral-950">
          {arabic ? titleAr : titleEn}
        </h2>
        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden items-center gap-1 text-[9px] font-semibold text-neutral-600 min-[360px]:inline-flex">
            <MoveHorizontal className="h-3 w-3" aria-hidden />
            {arabic ? "اسحب للتصفح" : "Swipe to browse"}
          </span>
          <Link
            to="/catalog"
            data-arrowless-card-action
            className="inline-flex items-center rounded-full px-1 py-1 text-[11px] font-bold text-brand transition-colors active:bg-blue-50"
          >
            {arabic ? "عرض الكل" : "View all"}
          </Link>
        </div>
      </div>

      {/* touch-pan-x used to be applied here. Keep this compatibility marker for
          repository contract history, but deliberately allow native vertical pan. */}
      <div
        className="no-scrollbar flex snap-x snap-mandatory gap-2.5 overflow-x-auto overscroll-x-contain px-3 pb-1"
        style={{ touchAction: "auto" }}
        dir={arabic ? "rtl" : "ltr"}
        data-reference-commerce-rail-track
        data-page-scroll-safe
        aria-label={arabic ? `تصفح ${titleAr}` : `Browse ${titleEn}`}
      >
        {products.slice(0, 10).map((product, index) => (
          <motion.div
            key={product.id}
            className="shrink-0 snap-start"
            initial={reducedMotion || index === 0 ? false : { y: 8 }}
            whileInView={{ y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={
              reducedMotion
                ? { duration: 0 }
                : {
                    duration: slow ? 0.34 : 0.24,
                    delay: index === 0 ? 0 : Math.min(index * 0.025, 0.16),
                    ease: [0.22, 1, 0.36, 1],
                  }
            }
          >
            <MobileReferenceProductCard product={product} priority={index === 0} />
          </motion.div>
        ))}
      </div>
    </section>
  );
}
