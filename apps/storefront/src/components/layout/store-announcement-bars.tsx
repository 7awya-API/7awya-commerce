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
    <div className="gt-store-announcement-bars">
      {announcements.map((item) => {
        const text = arabic ? item.text_ar : item.text_en;
        const rtl = item.direction === "rtl" || (item.direction === "auto" && arabic);

        return (
          <div
            key={item.id}
            className="gt-store-announcement"
            style={{ background: item.background, color: item.foreground }}
            dir={rtl ? "rtl" : "ltr"}
          >
            {item.link_url ? (
              <a href={item.link_url} className="gt-store-announcement__link">
                <span className="gt-store-announcement__content">{text}</span>
              </a>
            ) : (
              <div className="gt-store-announcement__link">
                <span className="gt-store-announcement__content">{text}</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
