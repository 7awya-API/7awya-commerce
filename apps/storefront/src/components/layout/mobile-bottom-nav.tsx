import { Link } from "@tanstack/react-router";
import { Home, LayoutGrid, MessageCircle, ShoppingCart, Tag, UserRound } from "lucide-react";
import { useCart } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { openHanaPanel } from "@/lib/hana-panel";
import { PRIMARY_PHONE_DISPLAY, PRIMARY_WHATSAPP } from "@/lib/contact-directory";

export function MobileBottomNav() {
  const { t, locale } = useLanguage();
  const cart = useCart();
  const arabic = locale.startsWith("ar");
  const items = [
    {
      kind: "link" as const,
      key: "home",
      to: "/" as const,
      label: t("nav.home"),
      icon: Home,
      exact: true,
      badge: 0,
    },
    {
      kind: "link" as const,
      key: "categories",
      to: "/catalog" as const,
      label: t("nav.categories"),
      icon: LayoutGrid,
      exact: false,
      badge: 0,
    },
    {
      kind: "link" as const,
      key: "offers",
      to: "/catalog" as const,
      label: t("nav.offers"),
      icon: Tag,
      exact: false,
      badge: 0,
    },
    {
      kind: "hana" as const,
      key: "hana",
      label: arabic ? "المساعدة الذكية Hana AI" : "Hana AI smart help",
      triggerLabel: arabic
        ? "فتح GT BOT — المساعدة الذكية Hana AI"
        : "Open GT BOT — Hana AI smart help",
    },
    {
      kind: "whatsapp" as const,
      key: "whatsapp",
      label: arabic ? "واتساب" : "WhatsApp",
      href: `https://wa.me/${PRIMARY_WHATSAPP}`,
      accessibleLabel: arabic
        ? `واتساب GARHY TECH على ${PRIMARY_PHONE_DISPLAY}`
        : `GARHY TECH WhatsApp at ${PRIMARY_PHONE_DISPLAY}`,
    },
    {
      kind: "link" as const,
      key: "account",
      to: "/account" as const,
      label: t("nav.account"),
      icon: UserRound,
      exact: false,
      badge: 0,
    },
    {
      kind: "link" as const,
      key: "cart",
      to: "/cart" as const,
      label: t("nav.cart"),
      icon: ShoppingCart,
      exact: false,
      badge: cart.count,
    },
  ];

  return (
    <nav
      aria-label="Primary mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_30px_-24px_rgba(15,23,42,.38)] backdrop-blur-xl md:hidden"
      data-reference-bottom-nav
    >
      <ul className="grid min-h-[72px] grid-cols-7 items-end px-0.5">
        {items.map((item) => {
          if (item.kind === "hana") {
            return (
              <li key={item.key} className="relative min-w-0" data-mobile-nav-item={item.key}>
                <button
                  type="button"
                  onClick={openHanaPanel}
                  aria-label={item.triggerLabel}
                  aria-haspopup="dialog"
                  aria-controls="gt-bot-storefront-dialog"
                  data-hana-nav-trigger
                  className="relative flex w-full min-w-0 flex-col items-center justify-end pb-1.5 pt-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d13f85]/35 focus-visible:ring-offset-2"
                >
                  <span
                    aria-hidden
                    data-hana-nav-portrait
                    className="gt-hana-nav-orbit relative -mt-4 grid h-12 w-12 place-items-center rounded-full"
                  >
                    <img
                      src="/assets/hana-ai-nav-96.svg"
                      alt=""
                      width={96}
                      height={96}
                      className="h-full w-full rounded-full object-contain"
                      loading="eager"
                      fetchPriority="low"
                      decoding="async"
                    />
                  </span>
                  <span
                    data-hana-nav-label
                    className="mt-1.5 block min-h-[11px] whitespace-nowrap text-[9px] font-black leading-[11px] tracking-[-0.015em] text-[#542777]"
                  >
                    Hana AI
                  </span>
                </button>
              </li>
            );
          }

          if (item.kind === "whatsapp") {
            return (
              <li key={item.key} className="min-w-0" data-mobile-nav-item={item.key}>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={item.accessibleLabel}
                  data-whatsapp-nav-trigger
                  className="relative flex min-w-0 flex-col items-center justify-center gap-0.5 py-2 text-[8px] font-bold text-[#137a42] transition-colors hover:text-[#0f6937] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25d366]/40 focus-visible:ring-offset-2"
                >
                  <span
                    aria-hidden
                    data-whatsapp-nav-icon
                    className="grid h-7 w-7 place-items-center rounded-full bg-[#25d366] text-white shadow-[0_6px_14px_-8px_rgba(18,140,74,.9)]"
                  >
                    <MessageCircle className="h-[17px] w-[17px]" strokeWidth={2.4} />
                  </span>
                  <span className="max-w-full truncate px-0.5">{item.label}</span>
                </a>
              </li>
            );
          }

          const Icon = item.icon;
          return (
            <li key={item.key} className="min-w-0" data-mobile-nav-item={item.key}>
              <Link
                to={item.to}
                activeOptions={{ exact: item.exact }}
                className="relative flex min-w-0 flex-col items-center justify-center gap-0.5 py-2 text-[8px] font-semibold text-neutral-700 transition-colors hover:text-neutral-950"
                activeProps={{ className: "text-[#1769e0]" }}
              >
                <span className="relative grid h-7 w-8 place-items-center rounded-full">
                  <Icon className="h-[18px] w-[18px]" aria-hidden />
                  {item.badge > 0 ? (
                    <span className="absolute -end-0.5 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[8px] font-black text-white">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  ) : null}
                </span>
                <span className="max-w-full truncate px-0.5">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
