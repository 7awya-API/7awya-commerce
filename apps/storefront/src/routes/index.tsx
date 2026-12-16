import { createFileRoute } from "@tanstack/react-router";
import type { CSSProperties } from "react";

import { LivingMasthead } from "@/components/brand/living-masthead";
import { Hero } from "@/components/home/hero";
import { StoreCampaignBanners } from "@/components/home/store-campaign-banners";
import { DeferredHomeSections } from "@/components/home/deferred-home-sections";
import { MobileReferenceHome } from "@/components/home/mobile-reference-home";
import { SiteHeader } from "@/components/layout/site-header";
import { StoreAnnouncementBars } from "@/components/layout/store-announcement-bars";
import { getHomePageData } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/")({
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
      {/* The living masthead belongs to the home page only, so product,
          catalog and checkout content stays at the top of the screen. */}
      <LivingMasthead />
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

        <div className="hidden md:block">
          <Hero visual={heroVisual} />
          <StoreCampaignBanners />
        </div>

        <DeferredHomeSections
          bestSellers={bestSellers}
          newArrivals={newArrivals}
          recommended={recommended}
          trending={trending}
          footerStyle={footerStyle}
        />
      </main>
    </>
  );
}
