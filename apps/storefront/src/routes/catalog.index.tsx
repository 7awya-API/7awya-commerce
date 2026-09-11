import { createFileRoute } from "@tanstack/react-router";

import { PageHeader } from "@/components/common/page-header";
import { GTGrowthCategoryZones } from "@/components/commerce/gt-growth-category-zones";
import { MobileReferenceCategories } from "@/components/commerce/mobile-reference-categories";
import { MobileReferenceRail } from "@/components/commerce/mobile-reference-rail";
import { ProductGrid } from "@/components/commerce/product-grid";
import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts } from "@/lib/api/catalog.functions";
import { getMarketExperience } from "@/lib/commerce/market-experience";

export const Route = createFileRoute("/catalog/")({
  head: () => ({
    meta: [
      { title: "Catalog — GToneMARKET by GARHY TECH" },
      {
        name: "description",
        content: "Browse the GToneMARKET catalog powered by WordPress and WooCommerce.",
      },
    ],
  }),
  loader: () => getCatalogProducts({ data: { limit: 24, offset: 0 } }),
  component: CatalogIndex,
});

function CatalogIndex() {
  const { products } = Route.useLoaderData();
  const { t, locale } = useLanguage();
  const copy = getMarketExperience(locale);

  return (
    <>
      <MobileReferenceCategories />

      <div className="space-y-3 pb-24 md:hidden">
        <div className="mx-3 overflow-hidden rounded-[18px] border border-[#dce8fb] bg-[linear-gradient(135deg,#07152f,#0d326b)] px-4 py-2 shadow-[0_16px_30px_-26px_rgba(15,43,91,.85)]">
          <img
            src="/assets/store-identity/05-garhy-tech-store-banner.webp"
            alt="GARHY TECH STORE"
            width={420}
            height={236}
            loading="lazy"
            decoding="async"
            className="mx-auto h-[76px] w-auto max-w-full object-contain"
          />
        </div>
        <GTGrowthCategoryZones />
        <MobileReferenceRail
          titleAr="المنتجات المتاحة"
          titleEn="Available products"
          products={products}
          slow={false}
        />
      </div>

      <div className="mx-auto hidden max-w-7xl px-4 py-10 sm:px-6 md:block lg:px-8">
        <div className="mb-7 grid items-center gap-6 overflow-hidden rounded-[28px] border border-border bg-[linear-gradient(120deg,#07152f,#0f3f82)] px-7 py-5 shadow-[0_24px_55px_-42px_rgba(23,105,224,.9)] lg:grid-cols-[1fr_360px]">
          <div className="text-white">
            <PageHeader eyebrow="GToneMARKET" title={t("catalog.title")} />
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/70">
              {copy.universe.subtitle}
            </p>
          </div>
          <img
            src="/assets/store-identity/05-garhy-tech-store-banner.webp"
            alt="GARHY TECH STORE"
            width={420}
            height={236}
            loading="lazy"
            decoding="async"
            className="mx-auto h-[128px] w-auto max-w-full object-contain lg:ms-auto"
          />
        </div>
        <div className="mb-8">
          <GTGrowthCategoryZones />
        </div>
        <ProductGrid products={products} emptySlots={12} />
      </div>
    </>
  );
}
