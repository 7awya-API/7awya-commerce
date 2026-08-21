import { Link } from "@tanstack/react-router";
import { ImageIcon } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

const GROUPS = [
  {
    titleAr: "الإلكترونيات",
    titleEn: "Electronics",
    tiles: [
      ["mobiles-accessories", "الجوالات والإكسسوارات", "Mobiles & accessories"],
      ["electronics", "الإلكترونيات", "Electronics"],
      ["gaming", "أساسيات ألعاب الفيديو", "Gaming"],
    ],
    rows: [
      ["الكاميرات", "Cameras"],
      ["أفضل مبيعًا", "Best sellers"],
      ["السماعات", "Audio"],
      ["ملحقات جديدة", "New accessories"],
    ],
  },
  {
    titleAr: "الجمال والعناية",
    titleEn: "Beauty & care",
    tiles: [
      ["beauty", "الجمال", "Beauty"],
      ["personal-care", "العناية الشخصية", "Personal care"],
      ["fragrance", "العطور", "Fragrance"],
    ],
    rows: [
      ["المكياج", "Makeup"],
      ["العناية بالبشرة", "Skin care"],
      ["العناية بالصحة", "Health care"],
      ["العناية بالشعر", "Hair care"],
      ["التغذية الرياضية", "Sports nutrition"],
    ],
  },
  {
    titleAr: "الأزياء",
    titleEn: "Fashion",
    tiles: [
      ["men-fashion", "الأزياء الرجالية", "Men fashion"],
      ["women-fashion", "الأزياء النسائية", "Women fashion"],
      ["kids-fashion", "أزياء الأطفال", "Kids fashion"],
    ],
    rows: [
      ["البناطيل", "Pants"],
      ["الملابس الرياضية", "Sportswear"],
      ["التيشيرتات", "T-shirts"],
      ["الشنط والإكسسوارات", "Bags & accessories"],
      ["الأحذية", "Shoes"],
    ],
  },
  {
    titleAr: "البيت والمطبخ",
    titleEn: "Home & kitchen",
    tiles: [
      ["home-kitchen", "البيت والمطبخ", "Home & kitchen"],
      ["baby", "معدات البيبي", "Baby gear"],
      ["baby-care", "العناية بالبيبي", "Baby care"],
    ],
    rows: [
      ["مستلزمات المنزل", "Home essentials"],
      ["أدوات التنظيف والعناية", "Cleaning tools"],
      ["المستلزمات الطبية", "Medical essentials"],
      ["شوف الكل", "View all"],
    ],
  },
  {
    titleAr: "الرياضة والألعاب",
    titleEn: "Sports & games",
    tiles: [
      ["sports", "الرياضة والأنشطة الخارجية", "Sports & outdoors"],
      ["toys", "الألعاب", "Toys"],
      ["watches", "الساعات", "Watches"],
    ],
    rows: [
      ["النظارات", "Eyewear"],
      ["ألعاب الأطفال", "Kids toys"],
      ["متجر الجمال", "Beauty store"],
      ["شوف الكل", "View all"],
    ],
  },
] as const;

export function MobileReferenceCategories() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";

  return (
    <div className="bg-white pb-24 md:hidden" data-reference-mobile-categories>
      {GROUPS.map((group, groupIndex) => (
        <section key={group.titleEn} className="border-b-[7px] border-[#f4f4f4] px-3 py-3">
          <h2 className="mb-2.5 text-[14px] font-black text-neutral-950">
            {arabic ? group.titleAr : group.titleEn}
          </h2>

          <div className="grid grid-cols-3 gap-2">
            {group.tiles.map(([slug, ar, en]) => (
              <Link key={slug} to="/catalog/$category" params={{ category: slug }}>
                <span className="grid aspect-[.92] place-items-center rounded-xl bg-[#f6f6f8] text-neutral-300">
                  <ImageIcon className="h-7 w-7" aria-hidden />
                </span>
                <span className="mt-1.5 block text-center text-[9px] font-bold leading-3 text-neutral-800">
                  {arabic ? ar : en}
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-3 space-y-1.5">
            {group.rows.map(([ar, en], rowIndex) => (
              <Link
                key={`${groupIndex}-${rowIndex}-${en}`}
                to="/catalog"
                className="flex min-h-10 items-center justify-center rounded-sm bg-[#f2f2f2] px-3 text-center text-[10px] font-semibold text-neutral-700 active:bg-neutral-200"
              >
                {arabic ? ar : en}
              </Link>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
