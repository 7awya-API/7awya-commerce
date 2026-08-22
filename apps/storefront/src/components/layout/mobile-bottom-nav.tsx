import { Link } from "@tanstack/react-router";
import { Home, LayoutGrid, ShoppingCart, Tag, UserRound } from "lucide-react";
import { useCart } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";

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
      label: arabic ? "المساعدة الذكية Hana AI" : "Hana AI smart help",
      triggerLabel: arabic
        ? "فتح GT BOT — المساعدة الذكية Hana AI"
        : "Open GT BOT — Hana AI smart help",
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

  const openHana = () => {
    document.querySelector<HTMLButtonElement>("[data-gt-bot-float] > button")?.click();
  };

  return (
    <nav
      aria-label="Primary mobile"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-neutral-200/90 bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-12px_30px_-24px_rgba(15,23,42,.38)] backdrop-blur-xl md:hidden"
      data-reference-bottom-nav
    >
      <ul className="grid min-h-[66px] grid-cols-6 items-end px-0.5">
        {items.map((item) => {
          if (item.kind === "hana") {
            return (
              <li key={item.key} className="relative min-w-0">
                <button
                  type="button"
                  onClick={openHana}
                  aria-label={item.triggerLabel}
                  aria-haspopup="dialog"
                  data-hana-nav-trigger
                  className="relative flex w-full min-w-0 flex-col items-center justify-end gap-0.5 pb-2 pt-1 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d13f85]/35 focus-visible:ring-offset-2"
                >
                  <span
                    aria-hidden
                    data-hana-nav-portrait
                    className="gt-hana-nav-orbit relative -mt-5 grid h-[54px] w-[54px] place-items-center rounded-full"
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
                  <span className="-mt-0.5 max-w-full truncate px-0.5 text-[8px] font-black leading-none tracking-[-0.01em] text-[#5b2c83]">
                    Hana AI
                  </span>
                </button>
              </li>
            );
          }

          const Icon = item.icon;
          return (
            <li key={item.key} className="min-w-0">
              <Link
                to={item.to}
                activeOptions={{ exact: item.exact }}
                className="relative flex min-w-0 flex-col items-center justify-center gap-0.5 py-2 text-[9px] font-semibold text-neutral-700 transition-colors hover:text-neutral-950"
                activeProps={{ className: "text-[#1769e0]" }}
              >
                <span className="relative grid h-7 w-9 place-items-center rounded-full">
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
