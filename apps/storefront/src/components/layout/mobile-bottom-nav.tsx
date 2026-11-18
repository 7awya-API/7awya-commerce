import { Link } from "@tanstack/react-router";
import { Home, LayoutGrid, MessageCircle, ShoppingCart, UserRound } from "lucide-react";
import { useCart } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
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
      key: "cart",
      to: "/cart" as const,
      label: t("nav.cart"),
      icon: ShoppingCart,
      exact: false,
      badge: cart.count,
    },
    {
      kind: "hana" as const,
      key: "hana",
      label: arabic ? "المساعدة الذكية HANA Market" : "HANA Market smart help",
      triggerLabel: arabic
        ? "فتح المساعدة الذكية HANA Market"
        : "Open HANA Market smart help",
    },
    {
      kind: "whatsapp" as const,
      key: "whatsapp",
      label: arabic ? "واتساب" : "WhatsApp",
      href: `https://wa.me/${PRIMARY_WHATSAPP}`,
      accessibleLabel: arabic
        ? `واتساب SUPER Store على ${PRIMARY_PHONE_DISPLAY}`
        : `SUPER Store WhatsApp at ${PRIMARY_PHONE_DISPLAY}`,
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
  ];

  return (
    <nav
      aria-label={arabic ? "التنقل الرئيسي" : "Primary mobile"}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-hairline bg-background pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_30px_-24px_rgba(15,23,42,.38)] md:hidden"
      data-reference-bottom-nav
    >
      <ul className="grid min-h-[72px] grid-cols-6 items-end px-1">
        {items.map((item) => {
          if (item.kind === "hana") {
            return (
              <li key={item.key} className="relative min-w-0" data-mobile-nav-item={item.key}>
                <Link
                  to="/hana"
                  aria-label={item.triggerLabel}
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
                    className="mt-1.5 block min-h-[12px] whitespace-nowrap text-[10px] font-black leading-[12px] tracking-[-0.01em] text-[#542777] dark:text-[#e3b7ff]"
                  >
                    HANA
                  </span>
                </Link>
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
                  className="relative flex min-w-0 flex-col items-center justify-center gap-1 py-2 text-[10px] font-bold text-[#137a42] transition-colors hover:text-[#0f6937] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#25d366]/40 focus-visible:ring-offset-2 dark:text-[#4ade80]"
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
                className="relative flex min-w-0 flex-col items-center justify-center gap-1 py-2 text-[10px] font-semibold text-foreground/70 transition-colors hover:text-foreground"
                activeProps={{ className: "text-[#1769e0] dark:text-[#79b8ff]", "aria-current": "page" }}
              >
                <span className="relative grid h-7 w-8 place-items-center rounded-full">
                  <Icon className="h-[19px] w-[19px]" aria-hidden />
                  {item.badge > 0 ? (
                    <span
                      className="absolute -end-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[9px] font-black text-white"
                      aria-label={arabic ? `${item.badge} في السلة` : `${item.badge} in cart`}
                    >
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
