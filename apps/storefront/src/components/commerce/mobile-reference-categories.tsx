import { Link } from "@tanstack/react-router";
import {
  Baby,
  Camera,
  Dumbbell,
  Gamepad2,
  Headphones,
  HeartPulse,
  Home,
  MonitorSmartphone,
  Shirt,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Watch,
  Wrench,
  type LucideIcon,
} from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useLanguage } from "@/hooks/use-language";

type CategoryTile = readonly [slug: string, ar: string, en: string, Icon: LucideIcon];
type CategoryRow = readonly [ar: string, en: string, slug?: string];
type CategoryGroup = {
  titleAr: string;
  titleEn: string;
    tiles: readonly CategoryTile[];
  rows: readonly CategoryRow[];
};

const GROUPS: readonly CategoryGroup[] = [
  {
    titleAr: "الإلكترونيات",
    titleEn: "Electronics",
    tiles: [
      ["mobiles-accessories", "الجوالات والإكسسوارات", "Mobiles & accessories", Smartphone],
      ["electronics", "الإلكترونيات", "Electronics", MonitorSmartphone],
      ["gaming", "أساسيات ألعاب الفيديو", "Gaming", Gamepad2],
    ],
    rows: [
      ["الكاميرات", "Cameras", "cameras"],
      ["السماعات", "Audio", "audio"],
      ["الساعات والأجهزة الذكية", "Watches & wearables", "wearables"],
      ["العدد والإكسسوارات", "Tools & accessories", "tools"],
    ],
  },
  {
    titleAr: "الجمال والعناية",
    titleEn: "Beauty & care",
    tiles: [
      ["beauty", "الجمال", "Beauty", Sparkles],
      ["personal-care", "العناية الشخصية", "Personal care", HeartPulse],
      ["fragrance", "العطور", "Fragrance", Sparkles],
    ],
    rows: [
      ["المكياج", "Makeup", "beauty"],
      ["العناية بالبشرة", "Skin care", "personal-care"],
      ["العناية بالصحة", "Health care", "personal-care"],
      ["العناية بالشعر", "Hair care", "personal-care"],
    ],
  },
  {
    titleAr: "الأزياء",
    titleEn: "Fashion",
    tiles: [
      ["men-fashion", "الأزياء الرجالية", "Men fashion", Shirt],
      ["women-fashion", "الأزياء النسائية", "Women fashion", ShoppingBag],
      ["kids-fashion", "أزياء الأطفال", "Kids fashion", Baby],
    ],
    rows: [
      ["الملابس", "Apparel", "fashion"],
      ["الأحذية والشنط", "Shoes & bags", "shoes"],
      ["الساعات والإكسسوارات", "Watches & accessories", "watches"],
      ["تصنيع الملابس حسب الطلب", "Made-to-order apparel", "apparel-manufacturing"],
    ],
  },
  {
    titleAr: "البيت والمطبخ",
    titleEn: "Home & kitchen",
    tiles: [
      ["home-kitchen", "البيت والمطبخ", "Home & kitchen", Home],
      ["baby", "معدات البيبي", "Baby gear", Baby],
      ["baby-care", "العناية بالبيبي", "Baby care", HeartPulse],
    ],
    rows: [
      ["مستلزمات المنزل", "Home essentials", "home"],
      ["الأجهزة المنزلية", "Home appliances", "appliances"],
      ["المطبخ والأجهزة الصغيرة", "Kitchen & small appliances", "kitchen"],
      ["العدد والأدوات", "Tools & hardware", "tools"],
    ],
  },
  {
    titleAr: "الرياضة والألعاب",
    titleEn: "Sports & games",
    tiles: [
      ["sports", "الرياضة والأنشطة الخارجية", "Sports & outdoors", Dumbbell],
      ["toys", "الألعاب", "Toys", Gamepad2],
      ["watches", "الساعات", "Watches", Watch],
    ],
    rows: [
      ["الألعاب والهوايات", "Toys & hobbies", "toys"],
      ["الكاميرات والتصوير", "Cameras & imaging", "cameras"],
      ["الصوتيات والسماعات", "Audio & headphones", "audio"],
      ["السيارات والإكسسوارات", "Automotive & accessories", "automotive"],
    ],
  },
];

const ROW_ICONS: LucideIcon[] = [Camera, Headphones, Watch, Wrench];

export function MobileReferenceCategories() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const reducedMotion = useReducedMotion();

  return (
    <div className="bg-background pb-24 md:hidden" data-reference-mobile-categories>
      <div className="border-b border-hairline bg-background px-3 pb-3 pt-2">
        <div className="overflow-hidden rounded-[22px] border border-orange-500/20 bg-[linear-gradient(135deg,#080d15_0%,#111a27_58%,#24170f_100%)] px-4 py-4 shadow-[0_16px_40px_-34px_rgba(255,118,33,.28)]">
          <span className="inline-flex items-center gap-1 rounded-full bg-background px-2.5 py-1 text-[9px] font-black tracking-[.08em] text-[#ff7621] shadow-sm">
            <Sparkles className="h-3 w-3" aria-hidden />
            HΛW¥Λ × GΛRH¥ TΞCH
          </span>
          <h1 className="mt-2 text-[20px] font-black leading-7 text-foreground">
            {arabic ? "كل الأقسام في مكان واحد" : "Every category in one place"}
          </h1>
          <p className="mt-1 max-w-[300px] text-[10px] font-medium leading-5 text-muted-foreground">
            {arabic
              ? "تصفح أقسام المتجر بسرعة، ثم انتقل مباشرة إلى المنتجات المتاحة داخل كل قسم."
              : "Browse the store quickly, then jump straight into the products available in each category."}
          </p>
        </div>
      </div>

      {GROUPS.map((group, groupIndex) => (
        <section
          key={group.titleEn}
          className="border-b border-hairline bg-gradient-to-br from-[#080d15] via-[#101a28] to-[#20150f] px-3 py-3.5 dark:from-card dark:via-card dark:to-muted"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-black text-foreground">
                {arabic ? group.titleAr : group.titleEn}
              </h2>
              <span className="mt-0.5 block text-[9px] font-semibold text-muted-foreground">
                {arabic ? "اختيارات سريعة" : "Quick access"}
              </span>
            </div>
            <span className="rounded-full border border-orange-500/20 bg-brand-soft px-2.5 py-1 text-[8px] font-black text-[#ff7621]">
              GT
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {group.tiles.map(([slug, ar, en, Icon]) => (
              <div key={slug}>
                <Link
                  to="/catalog/$category"
                  params={{ category: slug }}
                  data-arrowless-card
                  className={`group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621]/35 ${reducedMotion ? "transition-none active:scale-100" : "transition-transform active:scale-[.985]"}`}
                >
                  <span
                    className="relative grid aspect-[.96] place-items-center overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#182333] via-[#121d2b] to-[#2a190f] text-[#ff9a56] shadow-[0_12px_30px_-26px_rgba(255,118,33,.28)] dark:from-muted dark:via-card dark:to-slate-800"
                  >
                    <span
                      className="absolute inset-[7px] rounded-xl border border-white/10 bg-black/10"
                      aria-hidden
                    />
                    <Icon className="relative z-10 h-7 w-7" strokeWidth={1.8} aria-hidden />
                  </span>
                  <span className="mt-1.5 block min-h-6 text-center text-[9px] font-bold leading-3 text-foreground/90">
                    {arabic ? ar : en}
                  </span>
                </Link>
              </div>
            ))}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-1.5">
            {group.rows.map(([ar, en, slug], rowIndex) => {
              const RowIcon = ROW_ICONS[rowIndex % ROW_ICONS.length];
              const target = slug || group.tiles[0][0];
              return (
                <Link
                  key={`${groupIndex}-${rowIndex}-${en}`}
                  to="/catalog/$category"
                  params={{ category: target }}
                  data-arrowless-card
                  className="group flex min-h-11 items-center gap-2 rounded-xl border border-hairline bg-card px-2.5 text-start transition-all active:scale-[.985] active:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621]/35"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-card text-[#ff7621] shadow-sm">
                    <RowIcon className="h-3.5 w-3.5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 text-[9px] font-bold leading-3 text-foreground/80">
                    {arabic ? ar : en}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
