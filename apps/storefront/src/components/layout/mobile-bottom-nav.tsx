import { Link } from "@tanstack/react-router";
import { Home, LayoutGrid, ShoppingCart, UserRound } from "lucide-react";
import { HanaAvatar3D } from "@/components/hana/hana-avatar-3d";
import { useCart } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { HANA_MARKET } from "@/lib/hana-brand";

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
      kind: "hana" as const,
      key: "hana",
      triggerLabel: arabic
        ? `فتح المساعدة الذكية ${HANA_MARKET.name}`
        : `Open ${HANA_MARKET.name} smart help`,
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
      <ul className="grid min-h-[72px] grid-cols-5 items-end px-1">
        {items.map((item) => {
          if (item.kind === "hana") {
            return (
              <li key={item.key} className="relative min-w-0" data-mobile-nav-item={item.key}>
                <Link
                  to="/hana"
                  aria-label={item.triggerLabel}
                  data-hana-nav-trigger
                  className="relative flex w-full min-w-0 flex-col items-center justify-end pb-1.5 pt-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35 focus-visible:ring-offset-2"
                >
                  <span
                    data-hana-nav-mark
                    data-hana-nav-portrait
                    className="relative -mt-5 rounded-full ring-4 ring-background shadow-[0_10px_22px_-10px_rgba(23,105,224,.85)]"
                  >
                    <HanaAvatar3D size={50} staticMode />
                  </span>
                  <span
                    data-hana-nav-label
                    className="mt-1.5 block min-h-[12px] whitespace-nowrap text-[10px] font-black leading-[12px] tracking-[-0.01em] text-[#1d3f8f] dark:text-[#9fd0ff]"
                  >
                    {HANA_MARKET.name}
                  </span>
                </Link>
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
                activeProps={{
                  className: "text-[#1769e0] dark:text-[#79b8ff]",
                  "aria-current": "page",
                }}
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
