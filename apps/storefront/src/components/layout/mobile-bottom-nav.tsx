import { Link } from "@tanstack/react-router";
import { Home, LayoutGrid, ShoppingCart, Tag, UserRound } from "lucide-react";
import { useCart } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";

export function MobileBottomNav() {
  const { t } = useLanguage();
  const cart = useCart();
  const items = [
    {
      key: "home",
      to: "/" as const,
      label: t("nav.home"),
      icon: Home,
      exact: true,
      badge: 0,
    },
    {
      key: "categories",
      to: "/catalog" as const,
      label: t("nav.categories"),
      icon: LayoutGrid,
      exact: false,
      badge: 0,
    },
    {
      key: "offers",
      to: "/catalog" as const,
      label: t("nav.offers"),
      icon: Tag,
      exact: false,
      badge: 0,
    },
    {
      key: "account",
      to: "/account" as const,
      label: t("nav.account"),
      icon: UserRound,
      exact: false,
      badge: 0,
    },
    {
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
      className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200/90 bg-white/96 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_30px_-24px_rgba(15,23,42,.38)] backdrop-blur md:hidden"
      data-reference-bottom-nav
    >
      <ul className="grid min-h-[72px] grid-cols-5 items-center px-1">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.key} className="min-w-0" data-mobile-nav-item={item.key}>
              <Link
                to={item.to}
                activeOptions={{ exact: item.exact }}
                className="relative flex min-w-0 flex-col items-center justify-center gap-0.5 py-2 text-[9px] font-semibold text-neutral-700 transition-colors hover:text-neutral-950"
                activeProps={{ className: "text-[#1769e0]" }}
              >
                <span className="relative grid h-8 w-9 place-items-center rounded-full">
                  <Icon className="h-[19px] w-[19px]" aria-hidden />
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
