import { createFileRoute } from "@tanstack/react-router";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Hero } from "@/components/home/hero";
import { Marquees } from "@/components/home/marquees";
import { Categories } from "@/components/home/categories";
import { AIShopping } from "@/components/home/ai-shopping";
import { TrustSection } from "@/components/home/trust-section";
import { getHomePageData } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/")({
  loader: () => getHomePageData(),
  component: HomePage,
});

function HomePage() {
  const { categories } = Route.useLoaderData();

  return (
    <>
      <SiteHeader />

      <main className="min-h-screen bg-background">
        <Hero />

        <Marquees />

        <Categories categories={categories} />

        <section className="mx-auto max-w-7xl px-6 py-16">
          <AIShopping />
        </section>

        <TrustSection />
      </main>

      <SiteFooter />
    </>
  );
}
