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
    <section
      className="bg-[#f4f6f9] px-3 pb-24 pt-1 md:hidden"
      data-reference-mobile-empty-catalog
    >
      <div className="rounded-[22px] border border-blue-100 bg-white px-5 py-5 text-center shadow-[0_16px_40px_-34px_rgba(23,105,224,.7)]">
        <span className="mx-auto grid h-11 w-11 place-items-center rounded-2xl border border-blue-100 bg-blue-50 text-[#1769e0]">
          <PackageSearch className="h-5 w-5" aria-hidden />
        </span>
        <h2 className="mt-3 text-[14px] font-black text-neutral-950">
          {arabic ? "المنتجات ستظهر هنا عند توفرها" : "Products will appear here when available"}
        </h2>
        <p className="mx-auto mt-1 max-w-[290px] text-[10px] font-medium leading-5 text-neutral-600">
          {arabic
            ? "لا نعرض بيانات تجريبية. افتح الكتالوج للاطلاع على الأقسام والمنتجات المتاحة فعليًا."
            : "We do not show demo inventory. Open the catalog to browse categories and products that are actually available."}
        </p>
        <Link
          to="/catalog"
          className="mt-3 inline-flex min-h-9 items-center justify-center rounded-full bg-[#1769e0] px-5 text-[10px] font-black text-white shadow-[0_10px_24px_-14px_rgba(23,105,224,.95)] transition-transform active:scale-[.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35"
        >
          {arabic ? "فتح الكتالوج" : "Open catalog"}
        </Link>
      </div>
    </section>
  );
}
