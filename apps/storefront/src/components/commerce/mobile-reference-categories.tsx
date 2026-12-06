import { Link } from "@tanstack/react-router";
import type { CSSProperties } from "react";
import { motion, useReducedMotion } from "framer-motion";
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
import { useLanguage } from "@/hooks/use-language";
import { CATEGORY_VISUAL_ASSETS } from "@/lib/commerce/category-visuals";
import type { MarketCategoryKey } from "@/lib/commerce/market-experience";

type CategoryTile = readonly [
  slug: string,
  ar: string,
  en: string,
  Icon: LucideIcon,
  visual: MarketCategoryKey,
];
type CategoryRow = readonly [ar: string, en: string, slug?: string];
type CategoryGroup = {
  titleAr: string;
  titleEn: string;
  accent: string;
  tiles: readonly CategoryTile[];
  rows: readonly CategoryRow[];
};

const GROUPS: readonly CategoryGroup[] = [
  {
    titleAr: "الإلكترونيات",
    titleEn: "Electronics",
    accent: "from-[#fff0e5] to-[#fffaf6]",
    tiles: [
      [
        "mobiles-accessories",
        "الجوالات والإكسسوارات",
        "Mobiles & accessories",
        Smartphone,
        "phones",
      ],
      ["electronics", "الإلكترونيات", "Electronics", MonitorSmartphone, "computers"],
      ["gaming", "أساسيات ألعاب الفيديو", "Gaming", Gamepad2, "gaming"],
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
    accent: "from-[#fff0e5] to-[#fffaf6]",
    tiles: [
      ["beauty", "الجمال", "Beauty", Sparkles, "beauty"],
      ["personal-care", "العناية الشخصية", "Personal care", HeartPulse, "beauty"],
      ["fragrance", "العطور", "Fragrance", Sparkles, "perfumes"],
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
    accent: "from-[#f5f1ed] to-[#fffaf6]",
    tiles: [
      ["men-fashion", "الأزياء الرجالية", "Men fashion", Shirt, "fashion"],
      ["women-fashion", "الأزياء النسائية", "Women fashion", ShoppingBag, "fashion"],
      ["kids-fashion", "أزياء الأطفال", "Kids fashion", Baby, "baby"],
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
    accent: "from-[#fff0e5] to-[#fffaf6]",
    tiles: [
      ["home-kitchen", "البيت والمطبخ", "Home & kitchen", Home, "home"],
      ["baby", "معدات البيبي", "Baby gear", Baby, "baby"],
      ["baby-care", "العناية بالبيبي", "Baby care", HeartPulse, "beauty"],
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
    accent: "from-[#fff0e5] to-[#f5f1ed]",
    tiles: [
      ["sports", "الرياضة والأنشطة الخارجية", "Sports & outdoors", Dumbbell, "sports"],
      ["toys", "الألعاب", "Toys", Gamepad2, "toys"],
      ["watches", "الساعات", "Watches", Watch, "watches"],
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
    <div className="bg-[#fffaf6] pb-24 md:hidden" data-reference-mobile-categories>
      <div className="border-b border-orange-100 bg-white px-3 pb-3 pt-2">
        <div className="overflow-hidden rounded-[22px] border border-orange-100 bg-[linear-gradient(135deg,#171310_0%,#302018_58%,#f26a21_145%)] px-4 py-4 shadow-[0_16px_40px_-34px_rgba(23,105,224,.8)]">
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[9px] font-black tracking-[.08em] text-orange-200 shadow-sm">
            <Sparkles className="h-3 w-3" aria-hidden />
            HΛW¥Λ STORE
          </span>
          <h1 className="mt-2 text-[20px] font-black leading-7 text-white">
            {arabic ? "كل الأقسام في مكان واحد" : "Every category in one place"}
          </h1>
          <p className="mt-1 max-w-[300px] text-[10px] font-medium leading-5 text-orange-100/80">
            {arabic
              ? "تصفح أقسام المتجر بسرعة، ثم انتقل مباشرة إلى المنتجات المتاحة داخل كل قسم."
              : "Browse the store quickly, then jump straight into the products available in each category."}
          </p>
        </div>
      </div>

      {GROUPS.map((group, groupIndex) => (
        <motion.section
          key={group.titleEn}
          initial={reducedMotion ? false : { opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.16 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : {
                  duration: 0.3,
                  delay: Math.min(groupIndex * 0.03, 0.12),
                  ease: [0.22, 1, 0.36, 1],
                }
          }
          className="border-b-[7px] border-[#fff0e5] bg-white px-3 py-3.5"
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-black text-neutral-950">
                {arabic ? group.titleAr : group.titleEn}
              </h2>
              <span className="mt-0.5 block text-[9px] font-semibold text-neutral-600">
                {arabic ? "اختيارات سريعة" : "Quick access"}
              </span>
            </div>
            <span className="rounded-full border border-orange-100 bg-[#fff0e5] px-2.5 py-1 text-[8px] font-black text-[#b64a11]">
              HΛW¥Λ
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {group.tiles.map(([slug, ar, en, Icon, visual], tileIndex) => (
              <motion.div
                key={slug}
                initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={
                  reducedMotion
                    ? { duration: 0 }
                    : { duration: 0.24, delay: tileIndex * 0.04, ease: [0.22, 1, 0.36, 1] }
                }
                whileTap={reducedMotion ? undefined : { scale: 0.96 }}
              >
                <Link
                  to="/catalog/$category"
                  params={{ category: slug }}
                  data-arrowless-card
                  className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f26a21]/35"
                >
                  <span
                    data-mobile-category-scene={visual}
                    style={
                      {
                        "--gt-category-scene": `url("${CATEGORY_VISUAL_ASSETS[visual] ?? CATEGORY_VISUAL_ASSETS.phones}")`,
                      } as CSSProperties
                    }
                    className={`mobile-category-scene relative grid aspect-[.96] place-items-center overflow-hidden rounded-2xl border border-orange-100/80 text-white shadow-[0_12px_30px_-26px_rgba(23,19,16,.85)] transition-shadow group-active:shadow-none`}
                  >
                    <span
                      className="absolute inset-[7px] rounded-xl border border-white/45 bg-transparent"
                      aria-hidden
                    />
                    <Icon
                      className="relative z-10 h-7 w-7 drop-shadow-[0_2px_6px_rgba(0,0,0,.7)]"
                      strokeWidth={1.8}
                      aria-hidden
                    />
                  </span>
                  <span className="mt-1.5 block min-h-6 text-center text-[9px] font-bold leading-3 text-neutral-800">
                    {arabic ? ar : en}
                  </span>
                </Link>
              </motion.div>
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
                  className="group flex min-h-11 items-center gap-2 rounded-xl border border-neutral-200 bg-[#fafbfc] px-2.5 text-start transition-all active:scale-[.985] active:bg-blue-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-white text-[#f26a21] shadow-sm">
                    <RowIcon className="h-3.5 w-3.5" aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1 text-[9px] font-bold leading-3 text-neutral-700">
                    {arabic ? ar : en}
                  </span>
                </Link>
              );
            })}
          </div>
        </motion.section>
      ))}
    </div>
  );
}
