import { Link } from "@tanstack/react-router";

import { useLanguage } from "@/hooks/use-language";
import type { PublishedAnnouncement } from "@/lib/commerce/store-presentation.server";

export function StoreAnnouncementBars({ announcements }: { announcements: PublishedAnnouncement[] }) {
  const { locale } = useLanguage();
  const arabic = locale.startsWith("ar");
  if (!announcements.length) return null;

  return (
    <div className="relative z-40" aria-label={arabic ? "إعلانات المتجر" : "Store announcements"}>
      <style>{`
        @keyframes gt-store-announcement-marquee {
          from { transform: translate3d(0,0,0); }
          to { transform: translate3d(-50%,0,0); }
        }
        @keyframes gt-store-announcement-marquee-rtl {
          from { transform: translate3d(-50%,0,0); }
          to { transform: translate3d(0,0,0); }
        }
        @media (prefers-reduced-motion: reduce) {
          .gt-store-announcement-track { animation: none !important; transform: none !important; }
        }
      `}</style>
      {announcements.map((item) => {
        const text = arabic ? item.text_ar : item.text_en;
        const rtl = item.direction === "rtl" || (item.direction === "auto" && arabic);
        const content = (
          <span className="inline-flex min-h-9 shrink-0 items-center gap-8 px-6 text-[11px] font-black tracking-[.03em] sm:min-h-10 sm:text-xs">
            <span aria-hidden>◆</span>
            <span>{text}</span>
            <span aria-hidden>◆</span>
          </span>
        );

        return (
          <div
            key={item.id}
            className="overflow-hidden border-b border-white/10"
            style={{ background: item.background, color: item.foreground }}
          >
            <div
              className="gt-store-announcement-track flex w-max min-w-[200%] whitespace-nowrap will-change-transform"
              style={{
                animationName: rtl
                  ? "gt-store-announcement-marquee-rtl"
                  : "gt-store-announcement-marquee",
                animationDuration: `${Math.max(8, Math.min(120, item.speed))}s`,
                animationTimingFunction: "linear",
                animationIterationCount: "infinite",
              }}
            >
              {item.link_url ? (
                <Link
                  to={item.link_url.startsWith("/") ? item.link_url : undefined}
                  href={item.link_url.startsWith("/") ? undefined : item.link_url}
                  className="inline-flex min-w-1/2 items-center justify-around focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/70"
                >
                  {content}
                </Link>
              ) : (
                <span className="inline-flex min-w-1/2 items-center justify-around">{content}</span>
              )}
              <span className="inline-flex min-w-1/2 items-center justify-around" aria-hidden>
                {content}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
