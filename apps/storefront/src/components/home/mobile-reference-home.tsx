import { Link } from "@tanstack/react-router";
import { ImageIcon } from "lucide-react";
import { MobileReferenceRail } from "@/components/commerce/mobile-reference-rail";
import { useLanguage } from "@/hooks/use-language";
import type { HomePageData } from "@/lib/api/catalog.functions";

const QUICK_CATEGORIES = [
  ["الجوالات والإكسسوارات", "Mobiles & accessories"],
  ["الإلكترونيات", "Electronics"],
  ["الجمال", "Beauty"],
  ["شيّك العروض", "Offers"],
  ["أزياء النساء", "Women fashion"],
  ["الأجهزة المنزلية", "Home appliances"],
  ["مستلزمات المدرسة", "School essentials"],
  ["العناية والصحة", "Health & care"],
] as const;

const OFFER_TILES = [
  ["عروض لك", "Offers for you"],
  ["الأكثر طلبًا", "Popular picks"],
  ["مختارات التقنية", "Tech picks"],
] as const;

export function MobileReferenceHome({ data }: { data: HomePageData }) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";

  return (
    <div className="bg-[#f4f4f4] pb-5 md:hidden" data-reference-mobile-home>
      <section className="bg-[#d9f2ff] px-3 pb-3 pt-2">
        <div className="relative overflow-hidden rounded-xl bg-[#c9efff] px-4 py-5">
          <div className="absolute end-4 top-3 rounded bg-white/80 px-2 py-1 text-[9px] font-black text-neutral-700">
            GARHY TECH
          </div>
          <div className="grid min-h-[118px] grid-cols-[1fr_110px] items-center gap-3">
            <div>
              <p className="text-lg font-black leading-tight text-neutral-950">
                {arabic ? "مساحة الحملة الرئيسية" : "Main campaign area"}
              </p>
              <p className="mt-1 text-[11px] font-medium text-neutral-600">
                {arabic
                  ? "ضع صورة الحملة والنص الخاص بك هنا"
                  : "Add your campaign artwork and copy here"}
              </p>
            </div>
            <div className="grid h-24 place-items-center rounded-xl border border-dashed border-sky-300 bg-white/60 text-sky-400">
              <ImageIcon className="h-7 w-7" aria-hidden />
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-2 flex justify-center gap-1" aria-hidden>
            <span className="h-1.5 w-1.5 rounded-full bg-[#1769e0]" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
            <span className="h-1.5 w-1.5 rounded-full bg-white/80" />
          </div>
        </div>
      </section>

      <section className="bg-[#efe7ff] px-3 py-3">
        <div className="grid grid-cols-4 gap-x-2 gap-y-3">
          {QUICK_CATEGORIES.map(([ar, en], index) => (
            <Link key={en} to="/catalog" className="min-w-0 text-center">
              <span className="relative mx-auto grid aspect-square w-full max-w-[82px] place-items-center overflow-hidden rounded-xl bg-white/75 text-violet-300">
                <ImageIcon className="h-6 w-6" aria-hidden />
                {index === 3 ? (
                  <span className="absolute end-1 top-1 rounded bg-rose-500 px-1 py-0.5 text-[7px] font-black text-white">
                    GT
                  </span>
                ) : null}
              </span>
              <span className="mt-1 block line-clamp-2 text-[9px] font-bold leading-3 text-neutral-800">
                {arabic ? ar : en}
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-white px-3 py-3">
        <h2 className="mb-2 text-[15px] font-black text-neutral-950">
          {arabic ? "عروض لك" : "Offers for you"}
        </h2>
        <div
          className="no-scrollbar flex snap-x gap-2 overflow-x-auto"
          role="region"
          aria-label={arabic ? "عروض قابلة للتمرير أفقيًا" : "Horizontally scrollable offers"}
          tabIndex={0}
        >
          {OFFER_TILES.map(([ar, en], index) => (
            <div
              key={en}
              className={`min-w-[154px] snap-start rounded-xl p-3 ${
                index === 0 ? "bg-[#fde7f2]" : index === 1 ? "bg-[#e5f6e8]" : "bg-[#fff4cf]"
              }`}
            >
              <div className="grid h-16 place-items-center rounded-lg border border-dashed border-black/10 bg-white/60 text-neutral-300">
                <ImageIcon className="h-5 w-5" aria-hidden />
              </div>
              <p className="mt-2 text-[11px] font-black text-neutral-900">{arabic ? ar : en}</p>
              <span className="mt-1 inline-block text-[9px] font-bold text-neutral-600">
                {arabic ? "اكتشف الآن" : "Explore now"}
              </span>
            </div>
          ))}
        </div>
      </section>

      <div className="h-2 bg-[#f4f4f4]" />
      <MobileReferenceRail
        titleAr="الأفضل مبيعًا عشانك"
        titleEn="Best sellers for you"
        products={data.bestSellers}
      />
      <div className="h-2 bg-[#f4f4f4]" />
      <MobileReferenceRail
        titleAr="مقترح لك"
        titleEn="Recommended for you"
        products={data.recommended}
      />
      <div className="h-2 bg-[#f4f4f4]" />
      <MobileReferenceRail
        titleAr="وصل حديثًا"
        titleEn="New arrivals"
        products={data.newArrivals}
      />
      <div className="h-2 bg-[#f4f4f4]" />
      <MobileReferenceRail
        titleAr="طبّقنا الأسعار"
        titleEn="Price picks"
        products={data.trending}
      />
    </div>
  );
}
