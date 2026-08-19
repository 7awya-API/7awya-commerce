import { useLanguage } from "@/hooks/use-language";

const MARQUEE_DURATION_SECONDS = 34;

export function AnnouncementMarquee() {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const messages = ar
    ? [
        "قريبًا: الافتتاح والنشر الرسمي لمنصة GARHY TECH · GT Marketplace",
        "جارٍ استكمال إعدادات المنصة وتجهيز التراخيص الرسمية قبل الإطلاق",
        "جارٍ تجهيز كتالوج المنتجات ومراجعة بياناتها وصورها قبل النشر",
        "نسخة المعاينة الحالية للاختبار والتجهيز وليست إطلاقًا تجاريًا نهائيًا",
      ]
    : [
        "Coming soon: the official launch of GARHY TECH · GT Marketplace",
        "Platform configuration and official licensing preparations are in progress",
        "The product catalog, product data and imagery are being prepared for publication",
        "The current Preview is for testing and launch preparation, not the final commercial release",
      ];

  return (
    <div
      className="border-b border-white/10 bg-neutral-950 text-white"
      role="region"
      aria-label={ar ? "تنويهات تجهيز وإطلاق المنصة" : "Platform launch preparation notices"}
    >
      <div className="mx-auto flex min-h-9 max-w-7xl items-center gap-3 overflow-hidden px-3 sm:px-6 lg:px-8">
        <span className="relative z-10 inline-flex h-6 shrink-0 items-center rounded-full border border-amber-300/25 bg-amber-300/10 px-2.5 text-[10px] font-extrabold tracking-wide text-amber-200 shadow-[0_0_18px_rgba(252,211,77,0.08)]">
          <span className="me-1.5 h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_10px_rgba(252,211,77,0.8)]" />
          {ar ? "قريبًا" : "COMING SOON"}
        </span>

        <div className="min-w-0 flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_5%,black_95%,transparent)]">
          <div
            data-garhy-launch-marquee
            className="flex w-max items-center will-change-transform"
            style={{
              animation: `garhy-launch-marquee ${MARQUEE_DURATION_SECONDS}s linear infinite`,
            }}
          >
            {[...messages, ...messages].map((message, index) => (
              <span
                key={`${index}-${message}`}
                dir={ar ? "rtl" : "ltr"}
                className="inline-flex shrink-0 items-center whitespace-nowrap text-[11px] font-semibold text-white/80 sm:text-xs"
              >
                <span className="mx-4 h-1 w-1 rounded-full bg-amber-300/90 sm:mx-6" aria-hidden />
                {message}
              </span>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes garhy-launch-marquee {
          from { transform: translate3d(0, 0, 0); }
          to { transform: translate3d(-50%, 0, 0); }
        }
        @media (prefers-reduced-motion: reduce) {
          [data-garhy-launch-marquee] {
            animation: none !important;
            transform: none !important;
          }
        }
      `}</style>
    </div>
  );
}
