import { createFileRoute } from "@tanstack/react-router";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Hero } from "@/components/home/hero";
import { Marquees } from "@/components/home/marquees";
import { Categories } from "@/components/home/categories";
import { ProductRail } from "@/components/home/product-rail";
import { AIShopping } from "@/components/home/ai-shopping";
import { TrustSection } from "@/components/home/trust-section";
import { getHomePageData } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/")({
  loader: () => getHomePageData(),
  component: HomePage,
});

function HomePage() {
  const { categories, brands, bestSellers, newArrivals, recommended, trending } =
    Route.useLoaderData();

  return (
    <>
      <SiteHeader />

      <main className="min-h-screen bg-background">
        <Hero />

        <Marquees categories={categories} brands={brands} />

        <Categories categories={categories} />

        <ProductRail
          id="best-sellers"
          eyebrow={{ ar: "اختيارات العملاء", en: "Customer favorites" }}
          title={{ ar: "الأكثر مبيعًا", en: "Best sellers" }}
          products={bestSellers}
        />

        <ProductRail
          id="new-arrivals"
          eyebrow={{ ar: "وصل حديثًا", en: "Just arrived" }}
          title={{ ar: "أحدث المنتجات", en: "New arrivals" }}
          products={newArrivals}
        />

        <ProductRail
          id="featured-products"
          eyebrow={{ ar: "مختارات المتجر", en: "Store selection" }}
          title={{ ar: "منتجات مميزة", en: "Featured products" }}
          products={recommended}
        />

        <ProductRail
          id="top-rated"
          eyebrow={{ ar: "حسب تقييم WooCommerce", en: "From WooCommerce ratings" }}
          title={{ ar: "الأعلى تقييمًا", en: "Top rated" }}
          products={trending}
        />

        <section className="mx-auto max-w-7xl px-6 py-16">
          <AIShopping />
        </section>

        <TrustSection />
      </main>

      <SiteFooter />
    </>
  );
}
