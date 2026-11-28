import { BrandWordmark } from "@/components/common/brand-mark";
import { createFileRoute } from "@tanstack/react-router";

import { DesktopCatalogResults } from "@/components/commerce/desktop-catalog-results";
import { GTGrowthCategoryZones } from "@/components/commerce/gt-growth-category-zones";
import { MobileReferenceCategories } from "@/components/commerce/mobile-reference-categories";
import { MobileReferenceRail } from "@/components/commerce/mobile-reference-rail";

import { useLanguage } from "@/hooks/use-language";
import { getCatalogProducts } from "@/lib/api/catalog.functions";
import { getMarketExperience } from "@/lib/commerce/market-experience";

export const Route = createFileRoute("/catalog/")({
  head: () => ({
    meta: [
      { title: "Catalog — HΛW¥Λ × GΛRH¥ TΞCH" },
      {
        name: "description",
        content: "Browse the HΛW¥Λ × GΛRH¥ TΞCH catalog.",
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
          <BrandWordmark className="mx-auto h-[64px] w-auto text-white" />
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
        <div className="mb-7 grid items-center gap-6 overflow-hidden rounded-[28px] border border-orange-500/20 bg-[linear-gradient(120deg,#080d15,#1a120d_62%,#3b1c0c)] px-7 py-5 shadow-[0_24px_55px_-42px_rgba(255,118,33,.28)] lg:grid-cols-[1fr_360px]">
          <div className="text-white">
            <span className="text-[10px] font-black uppercase tracking-[.24em] text-orange-300">HΛW¥Λ × GΛRH¥ TΞCH</span>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/70">
              {copy.universe.subtitle}
            </p>
          </div>
          <BrandWordmark className="mx-auto h-[110px] w-auto text-white lg:ms-auto" />
        </div>
        <div className="mb-8">
          <GTGrowthCategoryZones />
        </div>
        <DesktopCatalogResults
          products={products}
          total={Route.useLoaderData().total}
          title={t("catalog.title")}
          eyebrow="HΛW¥Λ × GΛRH¥ TΞCH"
          description={copy.universe.subtitle}
        />
      </div>
    </>
  );
}
