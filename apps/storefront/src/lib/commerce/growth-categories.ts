import type { MarketCategoryKey } from "@/lib/commerce/market-experience";

export type GrowthCategory = {
  key: Extract<
    MarketCategoryKey,
    | "agriculturalSeeds"
    | "agriculturalPesticides"
    | "agriculturalMachinery"
    | "irrigationEquipment"
    | "automotive"
    | "automotiveParts"
  >;
  slug: string;
  ar: string;
  en: string;
  zone: "agro" | "automotive";
  descriptionAr: string;
  descriptionEn: string;
};

export const GROWTH_CATEGORIES: readonly GrowthCategory[] = [
  {
    key: "agriculturalSeeds",
    slug: "agricultural-seeds",
    ar: "البذور الزراعية",
    en: "Agricultural Seeds",
    zone: "agro",
    descriptionAr: "بذور ومنتجات زراعية عند توفرها من موردين موثقين.",
    descriptionEn: "Seeds and agricultural products when available from verified suppliers.",
  },
  {
    key: "agriculturalPesticides",
    slug: "agricultural-pesticides",
    ar: "المبيدات الزراعية",
    en: "Agricultural Pesticides",
    zone: "agro",
    descriptionAr: "منتجات مكافحة زراعية وفق بيانات المنتج والمورد المتاحة.",
    descriptionEn: "Crop-protection products based on available product and supplier data.",
  },
  {
    key: "agriculturalMachinery",
    slug: "agricultural-machinery",
    ar: "الآلات الزراعية",
    en: "Agricultural Machinery",
    zone: "agro",
    descriptionAr: "معدات وآلات للعمل الزراعي عند توفرها في الكتالوج.",
    descriptionEn: "Agricultural equipment and machinery when available in the catalog.",
  },
  {
    key: "irrigationEquipment",
    slug: "irrigation-equipment",
    ar: "آلات ومعدات الري",
    en: "Irrigation Equipment",
    zone: "agro",
    descriptionAr: "حلول ومعدات الري بحسب المنتجات المتاحة فعليًا.",
    descriptionEn: "Irrigation solutions based on products actually available.",
  },
  {
    key: "automotive",
    slug: "automotive",
    ar: "السيارات",
    en: "Cars",
    zone: "automotive",
    descriptionAr: "السيارات والمنتجات المرتبطة بها عند توفرها فعليًا في الكتالوج.",
    descriptionEn: "Cars and related products when actually available in the catalog.",
  },
  {
    key: "automotiveParts",
    slug: "automotive-parts",
    ar: "قطع غيار السيارات",
    en: "Automotive Parts",
    zone: "automotive",
    descriptionAr: "قطع غيار مع إظهار المصنع أو مصدر التوريد فقط عند توفر بيانات موثقة.",
    descriptionEn:
      "Parts with manufacturer or supply source shown only when verified data is available.",
  },
] as const;
