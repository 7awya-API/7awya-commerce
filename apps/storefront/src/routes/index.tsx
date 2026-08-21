import { createFileRoute } from "@tanstack/react-router";

import { Categories } from "@/components/home/categories";
import { Hero } from "@/components/home/hero";
import { LaunchCapabilities } from "@/components/home/launch-capabilities";
import { MarketplaceUniverse } from "@/components/home/marketplace-universe";
import { MerchandisingRails } from "@/components/home/merchandising-rails";
import { ProjectsShowcase } from "@/components/home/projects-showcase";
import { TrustSection } from "@/components/home/trust-section";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getHomePageData } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/")({
  loader: () => getHomePageData(),
  component: HomePage,
});

function HomePage() {
  const { categories, bestSellers, newArrivals, recommended, trending } = Route.useLoaderData();

  return (
    <>
      <SiteHeader />

      <main className="min-h-screen bg-background">
        <Hero />
        <LaunchCapabilities />
        <Categories categories={categories} />
        <MerchandisingRails
          bestSellers={bestSellers}
          newArrivals={newArrivals}
          recommended={recommended}
          trending={trending}
        />
        <MarketplaceUniverse />
        <ProjectsShowcase />
        <TrustSection />
      </main>

      <SiteFooter />
    </>
  );
}
