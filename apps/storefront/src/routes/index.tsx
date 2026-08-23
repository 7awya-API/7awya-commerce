import { createFileRoute } from "@tanstack/react-router";

import { Hero } from "@/components/home/hero";
import { GTPremiumDiscovery } from "@/components/home/gt-premium-discovery";
import { MarketplaceUniverse } from "@/components/home/marketplace-universe";
import { MerchandisingRails } from "@/components/home/merchandising-rails";
import { MobileReferenceHome } from "@/components/home/mobile-reference-home";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getHomePageData } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/")({
  loader: () => getHomePageData(),
  component: HomePage,
});

function HomePage() {
  const data = Route.useLoaderData();
  const { bestSellers, newArrivals, recommended, trending } = data;
  const discoveryProducts =
    recommended.length > 0 ? recommended : bestSellers.length > 0 ? bestSellers : newArrivals;

  return (
    <>
      <SiteHeader />

      <main className="bg-background md:min-h-screen">
        <MobileReferenceHome data={data} />

        <div className="md:hidden">
          <GTPremiumDiscovery products={discoveryProducts} />
        </div>

        <div className="hidden md:block">
          <Hero />
          <GTPremiumDiscovery products={discoveryProducts} />
          <MarketplaceUniverse />
          <MerchandisingRails
            bestSellers={bestSellers}
            newArrivals={newArrivals}
            recommended={recommended}
            trending={trending}
          />
        </div>
      </main>

      <div className="hidden md:block">
        <SiteFooter />
      </div>
    </>
  );
}
