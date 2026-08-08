import { createFileRoute } from "@tanstack/react-router";
import { ProductGrid } from "@/components/commerce/product-grid";
import { Categories } from "@/components/home/categories";
import { Hero } from "@/components/home/hero";
import { TrustSection } from "@/components/home/trust-section";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import { getHomePageData, type CatalogProduct } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/")({
  loader: () => getHomePageData(),
  component: HomePage,
});

function uniqueProducts(groups: CatalogProduct[][]): CatalogProduct[] {
  const seen = new Set<string>();
  const items: CatalogProduct[] = [];

  for (const product of groups.flat()) {
    if (seen.has(product.id)) continue;
    seen.add(product.id);
    items.push(product);
    if (items.length === 8) break;
  }

  return items;
}

function HomePage() {
  const { categories, bestSellers, newArrivals, recommended, trending } = Route.useLoaderData();
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const catalog = uniqueProducts([bestSellers, newArrivals, recommended, trending]);

  return (
    <>
      <SiteHeader />

      <main className="min-h-screen bg-background">
        <Hero />
        <Categories categories={categories} />

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-7 max-w-2xl">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-gold">
              {ar ? "واجهة المنتجات" : "Storefront catalog"}
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              {ar ? "بطاقات جاهزة لمنتجاتك" : "Product cards ready for your catalog"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {ar
                ? "إذا لم توجد منتجات أو صور، يبقى القالب نظيفًا وفارغًا. أضف المنتجات والصور من WooCommerce وستظهر تلقائيًا هنا."
                : "If products or images are not available yet, the template stays clean and empty. Add them in WooCommerce and they will appear here automatically."}
            </p>
          </div>

          <ProductGrid products={catalog} emptySlots={8} />
        </section>

        <TrustSection />
      </main>

      <SiteFooter />
    </>
  );
}
