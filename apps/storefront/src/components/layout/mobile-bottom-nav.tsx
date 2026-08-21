import { Link } from "@tanstack/react-router";
import { Home, LayoutGrid, ShoppingCart, Tag, UserRound } from "lucide-react";
import { useCart } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";

export function MobileBottomNav() {
  const { t } = useLanguage();
  const cart = useCart();
  const items = [
    { to: "/" as const, label: t("nav.home"), icon: Home, exact: true },
    { to: "/catalog" as const, label: t("nav.categories"), icon: LayoutGrid },
    { to: "/catalog" as const, label: t("nav.offers"), icon: Tag },
    { to: "/account" as const, label: t("nav.account"), icon: UserRound },
    { to: "/cart" as const, label: t("nav.cart"), icon: ShoppingCart, badge: cart.count },
  ];

  return (
    <nav
      aria-label="Primary mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
      data-reference-bottom-nav
    >
      <ul className="grid grid-cols-5 px-1">
        {items.map(({ to, label, icon: Icon, exact, badge }) => (
          <li key={`${to}-${label}`}>
            <Link
              to={to}
              activeOptions={{ exact }}
              className="relative flex min-w-0 flex-col items-center justify-center gap-0.5 py-2 text-[9px] font-semibold text-neutral-500 transition-colors hover:text-neutral-900"
              activeProps={{ className: "text-[#1769e0]" }}
            >
              <span className="relative grid h-7 w-9 place-items-center rounded-full">
                <Icon className="h-[18px] w-[18px]" aria-hidden />
                {badge && badge > 0 ? (
                  <span className="absolute -end-0.5 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[8px] font-black text-white">
                    {badge > 99 ? "99+" : badge}
                  </span>
                ) : null}
              </span>
              <span className="max-w-full truncate px-1">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
