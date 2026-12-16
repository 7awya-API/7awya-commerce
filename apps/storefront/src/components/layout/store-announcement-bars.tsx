import { useLanguage } from "@/hooks/use-language";
import type { PublishedAnnouncement } from "@/lib/commerce/store-presentation.server";

export function StoreAnnouncementBars({
  announcements,
}: {
  announcements: PublishedAnnouncement[];
}) {
  const { locale } = useLanguage();
  const arabic = locale.startsWith("ar");
  if (!announcements.length) return null;

  return (
    <div
      className="relative z-40"
      aria-label={arabic ? "إعلانات المتجر" : "Store announcements"}
    >
      {announcements.map((item) => {
        const text = arabic ? item.text_ar : item.text_en;
        const rtl = item.direction === "rtl" || (item.direction === "auto" && arabic);
        const content = (
          <span
            className={[
              "inline-flex min-h-9 items-center gap-3 px-4 text-[11px] font-black tracking-[.03em]",
              "sm:min-h-10 sm:text-xs",
            ].join(" ")}
          >
            <span aria-hidden className="text-[#ff9b42]">
              ◆
            </span>
            <span>{text}</span>
          </span>
        );

        return (
          <div
            key={item.id}
            className="border-b border-white/10"
            style={{ background: item.background, color: item.foreground }}
            dir={rtl ? "rtl" : "ltr"}
          >
            {item.link_url ? (
              <a
                href={item.link_url}
                className={[
                  "flex min-h-9 items-center justify-center text-center",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset",
                  "focus-visible:ring-white/70",
                ].join(" ")}
              >
                {content}
              </a>
            ) : (
              <div className="flex min-h-9 items-center justify-center text-center">
                {content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
