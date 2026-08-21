import { createFileRoute, Link } from "@tanstack/react-router";
import { PackageSearch } from "lucide-react";

import { Categories } from "@/components/home/categories";
import { Hero } from "@/components/home/hero";
import { LaunchCapabilities } from "@/components/home/launch-capabilities";
import { MarketplaceUniverse } from "@/components/home/marketplace-universe";
import { MerchandisingRails } from "@/components/home/merchandising-rails";
import { MobileReferenceHome } from "@/components/home/mobile-reference-home";
import { ProjectsShowcase } from "@/components/home/projects-showcase";
import { TrustSection } from "@/components/home/trust-section";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import { getHomePageData } from "@/lib/api/catalog.functions";

export const Route = createFileRoute("/")({
  loader: () => getHomePageData(),
  component: HomePage,
});

function HomePage() {
  const data = Route.useLoaderData();
  const { categories, bestSellers, newArrivals, recommended, trending } = data;
  const hasMobileProducts = [bestSellers, newArrivals, recommended, trending].some(
    (products) => products.length > 0,
  );

  return (
    <>
      <SiteHeader />

      <main className="bg-background md:min-h-screen">
        <MobileReferenceHome data={data} />
        {!hasMobileProducts ? <MobileCatalogEmptyState /> : null}

        <div className="hidden md:block">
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
        </div>
      </main>

      <div className="hidden md:block">
        <SiteFooter />
      </div>
    </>
  );
}

function MobileCatalogEmptyState() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";

  return (
    <section className="bg-[#f4f6f9] px-3 pb-24 pt-1 md:hidden" data-reference-mobile-empty-catalog>
      <div className="flex min-h-[76px] items-center gap-2.5 rounded-[20px] border border-blue-100 bg-white p-3 shadow-[0_14px_36px_-32px_rgba(23,105,224,.75)]">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-blue-100 bg-blue-50 text-[#1769e0]">
          <PackageSearch className="h-4.5 w-4.5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-[11px] font-black leading-4 text-neutral-950">
            {arabic ? "لا توجد منتجات متاحة حاليًا" : "No products available right now"}
          </h2>
          <p className="mt-0.5 text-[8px] font-semibold leading-3.5 text-neutral-600">
            {arabic ? "لا نعرض بيانات تجريبية." : "We do not show demo inventory."}
          </p>
        </div>
        <Link
          to="/catalog"
          className="inline-flex min-h-8 shrink-0 items-center justify-center rounded-full bg-[#1769e0] px-3 text-[9px] font-black text-white shadow-[0_8px_20px_-12px_rgba(23,105,224,.95)] transition-transform active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35"
        >
          {arabic ? "الكتالوج" : "Catalog"}
        </Link>
      </div>
    </section>
  );
}
