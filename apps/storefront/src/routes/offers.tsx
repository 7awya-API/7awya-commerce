import { createFileRoute } from "@tanstack/react-router";
import { BadgePercent, ArrowUpLeft, ArrowUpRight } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { ProductGrid } from "@/components/commerce/product-grid";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogOffers } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/offers")({
  loader: () => getCatalogOffers({ data: { limit: 100 } }),
  head: () => ({
    meta: [
      { title: "Offers & Deals — HΛW¥Λ × GΛRH¥ TΞCH" },
      { name: "description", content: "Browse current product offers in the HΛW¥Λ marketplace." },
    ],
  }),
  component: OffersPage,
});

function OffersPage() {
  const { products, total } = Route.useLoaderData();
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const Back = arabic ? ArrowUpRight : ArrowUpLeft;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section
          className="relative isolate mx-auto mt-4 w-[calc(100%-2rem)] max-w-7xl overflow-hidden rounded-[26px] border border-orange-500/20 px-5 py-8 sm:px-8 sm:py-10"
          style={{
            backgroundImage:
              "linear-gradient(110deg,rgba(5,10,18,.92),rgba(8,13,21,.72),rgba(36,23,15,.82)),url(/assets/banners/hawiya-port-orange.svg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="relative z-10 max-w-2xl" dir={arabic ? "rtl" : "ltr"}>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/25 bg-black/30 px-3 py-1.5 text-[10px] font-black tracking-[.18em] text-orange-200">
              <BadgePercent className="h-3.5 w-3.5" />
              HΛW¥Λ • OFFERS
            </span>
            <h1 className="mt-4 text-2xl font-black leading-tight text-white sm:text-4xl">
              {arabic ? "عروض HΛW¥Λ المتاحة" : "Current HΛW¥Λ offers"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">
              {arabic
                ? "منتجات يتوفر لها سعر مقارنة أعلى من السعر الحالي. الأسعار المعروضة من كتالوج المتجر."
                : "Products with a current price below their recorded comparison price. Prices are taken from the live store catalog."}
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8" aria-live="polite">
          <div className="mb-5 flex items-end justify-between gap-3">
            <PageHeader
              eyebrow={arabic ? "العروض والخصومات" : "OFFERS & DEALS"}
              title={arabic ? "اختيارات بأسعار مخفّضة" : "Products with reduced prices"}
              description={
                arabic
                  ? "تُعرض هنا المنتجات المسجلة فعليًا بسعر مقارنة أعلى من سعر البيع."
                  : "Only products whose recorded comparison price exceeds the current selling price appear here."
              }
            />
            <span className="shrink-0 rounded-full border border-brand/20 bg-brand-soft px-3 py-1.5 text-xs font-black text-brand">
              {total} {arabic ? "منتج" : "products"}
            </span>
          </div>
          {products.length ? (
            <ProductGrid products={products} emptySlots={0} priorityCount={4} />
          ) : (
            <EmptyState
              icon={<BadgePercent className="h-6 w-6" />}
              title={arabic ? "لا توجد عروض مسجلة حاليًا" : "No current offers"}
              description={
                arabic
                  ? "ستظهر المنتجات هنا عند تسجيل سعر مقارنة أعلى من سعر البيع في الكتالوج."
                  : "Products will appear here when the catalog records a comparison price above the selling price."
              }
            />
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
