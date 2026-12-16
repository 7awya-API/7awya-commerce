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
      className="gt-store-announcement-bars"
      aria-label={arabic ? "إعلانات المتجر" : "Store announcements"}
    >
      {announcements.map((item) => {
        const text = arabic ? item.text_ar : item.text_en;
        const rtl = item.direction === "rtl" || (item.direction === "auto" && arabic);
        const content = (
          <span className="gt-store-announcement__content">
            <span aria-hidden className="gt-store-announcement__marker">
              ◆
            </span>
            <span>{text}</span>
          </span>
        );

        return (
          <div
            key={item.id}
            className="gt-store-announcement"
            style={{ background: item.background, color: item.foreground }}
            dir={rtl ? "rtl" : "ltr"}
          >
            {item.link_url ? (
              <a href={item.link_url} className="gt-store-announcement__link">
                {content}
              </a>
            ) : (
              <div className="gt-store-announcement__link">{content}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}
