import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BadgePercent, LoaderCircle } from "lucide-react";

import { EmptyState } from "@/components/common/empty-state";
import { PageHeader } from "@/components/common/page-header";
import { ProductGrid } from "@/components/commerce/product-grid";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogOffers, type CatalogProduct } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/offers")({
  loader: () => getCatalogOffers({ data: { limit: 24, offset: 0 } }),
  head: () => ({
    meta: [
      { title: "Offers — HΛW¥Λ STORE" },
      {
        name: "description",
        content: "Browse catalog products with an active recorded comparison price.",
      },
    ],
  }),
  component: OffersPage,
});

function OffersPage() {
  const data = Route.useLoaderData();
  const { products, total } = data;
  const [loaded, setLoaded] = useState<CatalogProduct[]>(products);
  const [nextOffset, setNextOffset] = useState(data.nextOffset);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { lang } = useLanguage();
  const arabic = lang === "ar";

  useEffect(() => {
    setLoaded(products);
    setNextOffset(data.nextOffset);
    setError("");
  }, [products, data.nextOffset]);

  const loadMore = async () => {
    if (loading || nextOffset >= total) return;
    setLoading(true);
    setError("");
    try {
      const next = await getCatalogOffers({ data: { limit: 24, offset: nextOffset } });
      setLoaded((current) => {
        const ids = new Set(current.map((product) => product.id));
        return [...current, ...next.products.filter((product) => !ids.has(product.id))];
      });
      setNextOffset(next.nextOffset);
    } catch {
      setError(arabic ? "تعذر تحميل المزيد من العروض." : "Could not load more offers.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section
          className="relative isolate mx-auto mt-4 w-[calc(100%-2rem)] max-w-7xl overflow-hidden rounded-[26px] border border-brand/20 px-5 py-8 sm:px-8 sm:py-10"
          style={{
            backgroundImage:
              "linear-gradient(110deg,rgba(5,10,18,.92),rgba(8,13,21,.72),rgba(36,23,15,.82)),url(/assets/banners/hawiya-port-orange.svg)",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        >
          <div className="relative z-10 max-w-2xl" dir={arabic ? "rtl" : "ltr"}>
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-black/30 px-3 py-1.5 text-[10px] font-black tracking-[.18em] text-orange-200">
              <BadgePercent className="h-3.5 w-3.5" />
              HΛW¥Λ • OFFERS
            </span>
            <h1 className="mt-4 text-2xl font-black leading-tight text-white sm:text-4xl">
              {arabic ? "عروض HΛW¥Λ المتاحة" : "Current HΛW¥Λ offers"}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/75">
              {arabic
                ? "منتجات يتوفر لها سعر مقارنة أعلى من السعر الحالي، بحسب بيانات الكتالوج."
                : "Products whose recorded comparison price is higher than the current selling price."}
            </p>
          </div>
        </section>

        <section
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8"
          aria-live="polite"
          aria-busy={loading}
        >
          <div className="mb-5 flex items-end justify-between gap-3">
            <PageHeader
              eyebrow={arabic ? "العروض والأسعار المخفّضة" : "OFFERS"}
              title={arabic ? "منتجات بأسعار مخفّضة" : "Products with reduced prices"}
              description={
                arabic
                  ? "تُعرض المنتجات المسجلة فعليًا بسعر مقارنة أعلى من سعر البيع."
                  : "Only products whose recorded comparison price exceeds the selling price appear here."
              }
            />
            <span className="shrink-0 rounded-full border border-brand/20 bg-brand-soft px-3 py-1.5 text-xs font-black text-brand">
              {loaded.length} {arabic ? "منتج" : "products"}
            </span>
          </div>

          {loaded.length > 0 || nextOffset < total ? (
            <>
              {loaded.length > 0 ? (
                <ProductGrid products={loaded} emptySlots={0} priorityCount={4} />
              ) : (
                <p className="rounded-2xl border border-hairline bg-card px-4 py-5 text-center text-sm text-muted-foreground">
                  {arabic
                    ? "جارٍ فحص المنتجات المسجلة بعروض…"
                    : "Checking catalog products for offers…"}
                </p>
              )}

              {error ? (
                <p role="alert" className="mt-4 text-sm font-semibold text-destructive">
                  {error}
                </p>
              ) : null}

              {nextOffset < total ? (
                <div className="mt-7 flex justify-center">
                  <button
                    type="button"
                    onClick={() => void loadMore()}
                    disabled={loading}
                    className="inline-flex h-11 min-w-52 items-center justify-center gap-2 rounded-full border border-brand/35 bg-brand-soft px-6 text-sm font-extrabold text-brand transition hover:border-brand disabled:cursor-wait disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/45"
                  >
                    {loading ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                        {arabic ? "جارٍ تحميل العروض…" : "Loading offers…"}
                      </>
                    ) : arabic ? (
                      "تحميل المزيد من العروض"
                    ) : (
                      "Load more offers"
                    )}
                  </button>
                </div>
              ) : null}
            </>
          ) : (
            <EmptyState
              icon={<BadgePercent className="h-6 w-6" />}
              title={arabic ? "لا توجد عروض مسجلة حاليًا" : "No current offers"}
              description={
                arabic
                  ? "ستظهر المنتجات هنا عند تسجيل سعر مقارنة أعلى من سعر البيع في الكتالوج."
                  : "Products appear here when the catalog records a comparison price above the selling price."
              }
            />
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
