import { Link } from "@tanstack/react-router";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import type { CatalogProduct } from "@/lib/api/catalog.functions";
import { MobileReferenceProductCard } from "@/components/commerce/mobile-reference-product-card";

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

  const movement = arabic ? 34 : -34;

  return (
    <section className="bg-white py-3" data-reference-commerce-rail>
      <div className="mb-2.5 flex items-center justify-between px-3">
        <h2 className="text-[15px] font-black text-neutral-950">{arabic ? titleAr : titleEn}</h2>
        <Link
          to="/catalog"
          className="inline-flex items-center gap-0.5 text-[11px] font-bold text-[#1769e0]"
        >
          {arabic ? "عرض الكل" : "View all"}
          <Arrow className="h-3 w-3" aria-hidden />
        </Link>
      </div>

      <div className="overflow-hidden">
        <motion.div
          className="no-scrollbar flex w-max snap-x snap-mandatory gap-2.5 px-3"
          dir={arabic ? "rtl" : "ltr"}
          animate={slow && !reducedMotion ? { x: [0, movement, 0] } : { x: 0 }}
          transition={
            slow && !reducedMotion
              ? { duration: 22, repeat: Infinity, repeatType: "loop", ease: "easeInOut" }
              : undefined
          }
        >
          {products.slice(0, 10).map((product) => (
            <div key={product.id} className="shrink-0 snap-start">
              <MobileReferenceProductCard product={product} />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
