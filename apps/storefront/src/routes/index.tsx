import { createFileRoute } from "@tanstack/react-router";
import type { CSSProperties } from "react";

import { Hero } from "@/components/home/hero";
import { GTPremiumDiscovery } from "@/components/home/gt-premium-discovery";
import { MarketplaceUniverse } from "@/components/home/marketplace-universe";
import { MerchandisingRails } from "@/components/home/merchandising-rails";
import { MobileReferenceHome } from "@/components/home/mobile-reference-home";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { StoreAnnouncementBars } from "@/components/layout/store-announcement-bars";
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

function cssUrl(value?: string): string {
  return value ? `url(${JSON.stringify(value)})` : "none";
}

function HomePage() {
  const data = Route.useLoaderData();
  const { bestSellers, newArrivals, recommended, trending, presentation } = data;
  const homeVisual = presentation.visualSlots["home.background"] ?? {};
  const heroVisual = presentation.visualSlots["home.hero"] ?? {};
  const productCardVisual = presentation.visualSlots["product.card.background"] ?? {};
  const categoryCardVisual = presentation.visualSlots["category.card.background"] ?? {};
  const footerVisual = presentation.visualSlots["footer.background"] ?? {};

  const runtimeStyle = {
    backgroundColor: homeVisual.backgroundColor || undefined,
    backgroundImage: homeVisual.imageUrl ? cssUrl(homeVisual.imageUrl) : undefined,
    backgroundSize: homeVisual.fit || "cover",
    backgroundPosition: homeVisual.position || "center",
    backgroundRepeat: "no-repeat",
    "--gt-product-card-background-image": cssUrl(productCardVisual.imageUrl),
    "--gt-product-card-background-color": productCardVisual.backgroundColor || "var(--card)",
    "--gt-category-card-background-image": cssUrl(categoryCardVisual.imageUrl),
    "--gt-category-card-background-color": categoryCardVisual.backgroundColor || "var(--card)",
  } as CSSProperties;

  const footerStyle = {
    backgroundColor: footerVisual.backgroundColor || undefined,
    backgroundImage: footerVisual.imageUrl ? cssUrl(footerVisual.imageUrl) : undefined,
    backgroundSize: footerVisual.fit || "cover",
    backgroundPosition: footerVisual.position || "center",
  } as CSSProperties;

  return (
    <>
      <StoreAnnouncementBars announcements={presentation.announcements} />
      <SiteHeader />

      <main className="bg-background md:min-h-screen" style={runtimeStyle}>
        <style>{`
          [data-commerce-product-card] {
            background-color: var(--gt-product-card-background-color, var(--card));
            background-image: var(--gt-product-card-background-image, none);
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
          }
          [data-marketplace-category] {
            background-color: var(--gt-category-card-background-color, var(--card));
            background-image: var(--gt-category-card-background-image, none);
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
          }
        `}</style>

        <MobileReferenceHome data={data} />

        <div className="md:hidden">
          <GTPremiumDiscovery />
        </div>

        <div className="hidden md:block">
          <Hero visual={heroVisual} />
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

      <div className="hidden md:block" style={footerStyle}>
        <SiteFooter />
      </div>
    </>
  );
}
