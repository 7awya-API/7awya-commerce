import { createFileRoute } from "@tanstack/react-router";

import { Hero } from "@/components/home/hero";
import { GTPremiumDiscovery } from "@/components/home/gt-premium-discovery";
import { MarketplaceUniverse } from "@/components/home/marketplace-universe";
import { MerchandisingRails } from "@/components/home/merchandising-rails";
import { MobileReferenceHome } from "@/components/home/mobile-reference-home";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getHomePageData } from "@/lib/api/catalog.functions";

const MOBILE_MASTHEAD_SRC_SET =
  "/assets/gt-mobile-header.webp 887w, /assets/gt-mobile-header-hd.webp 1774w";

export const Route = createFileRoute("/")({
  head: () => ({
    links: [
      {
        rel: "preload",
        href: "/assets/gt-mobile-header.webp",
        as: "image",
        type: "image/webp",
        media: "(max-width: 767px)",
        imageSrcSet: MOBILE_MASTHEAD_SRC_SET,
        imageSizes: "100vw",
      },
    ],
  }),
  loader: () => getHomePageData(),
  component: HomePage,
});

function HomePage() {
  const data = Route.useLoaderData();
  const { bestSellers, newArrivals, recommended, trending } = data;

  return (
    <>
      <SiteHeader />

      <main className="bg-background md:min-h-screen">
        <MobileReferenceHome data={data} />

        <div className="md:hidden">
          <GTPremiumDiscovery />
        </div>

        <div className="hidden md:block">
          <Hero />
          <GTPremiumDiscovery />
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
