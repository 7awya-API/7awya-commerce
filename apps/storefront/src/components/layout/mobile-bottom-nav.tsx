import { Link } from "@tanstack/react-router";
import { Home, LayoutGrid, ShoppingBag, Tag, User } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function MobileBottomNav() {
  const { t } = useLanguage();
  const items = [
    { to: "/" as const, label: t("nav.home"), icon: Home, exact: true },
    { to: "/catalog" as const, label: t("nav.categories"), icon: LayoutGrid },
    { to: "/catalog" as const, label: t("nav.offers"), icon: Tag, highlight: true },
    { to: "/account" as const, label: t("nav.account"), icon: User },
    { to: "/cart" as const, label: t("nav.cart"), icon: ShoppingBag },
  ];

  return (
    <nav
      aria-label="Primary mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-background/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-10px_30px_-22px_rgba(0,0,0,.45)] backdrop-blur-xl md:hidden"
    >
      <ul className="mx-auto grid max-w-7xl grid-cols-5 px-1">
        {items.map(({ to, label, icon: Icon, exact, highlight }) => (
          <li key={`${to}-${label}`}>
            <Link
              to={to}
              activeOptions={{ exact }}
              className="flex min-w-0 flex-col items-center justify-center gap-0.5 py-2 text-[9px] font-bold text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-gold" }}
            >
              <span
                className={`grid h-9 w-9 place-items-center rounded-xl transition-colors ${
                  highlight ? "bg-gold/10 text-gold" : ""
                }`}
              >
                <Icon className="h-[18px] w-[18px]" aria-hidden />
              </span>
              <span className="max-w-full truncate px-1">{label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
