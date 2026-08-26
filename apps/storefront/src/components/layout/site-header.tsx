import { Link } from "@tanstack/react-router";
import {
  Bell,
  ChevronDown,
  Heart,
  LayoutGrid,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
} from "lucide-react";
import { useState } from "react";
import { AnnouncementMarquee } from "@/components/common/announcement-marquee";
import { CustomerAvatar } from "@/components/common/customer-avatar";
import { LanguageToggle } from "@/components/common/language-toggle";
import { Logo } from "@/components/common/logo";
import { RotatingSearchHint } from "@/components/common/rotating-search-hint";
import { SearchOverlay } from "@/components/common/search-overlay";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { CountrySwitcher } from "@/components/commerce/country-switcher";
import { GtBalanceChip } from "@/components/commerce/gt-balance-chip";
import { MobileDeliveryHeader } from "@/components/commerce/mobile-delivery-header";
import { MegaMenu } from "@/components/layout/mega-menu";
import { Button } from "@/components/ui/button";
import { useCart, useWishlist } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";
import { getMarketUi } from "@/lib/commerce/market-ui";
import { openHanaPanel } from "@/lib/hana-panel";

const MOBILE_MASTHEAD_SRC_SET =
  "/assets/gt-mobile-header.webp 887w, /assets/gt-mobile-header-hd.webp 1774w";

export function SiteHeader() {
  const { t, locale } = useLanguage();
  const ui = getMarketUi(locale);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const cart = useCart();
  const wish = useWishlist();

  // Mounting the animated search dialog is deliberately deferred by one paint.
  // This keeps the tap/click interaction responsive on throttled mobile CPUs
  // without changing the search surface or its behavior after it opens.
  const openSearch = () => {
    if (typeof window === "undefined") {
      setSearchOpen(true);
      return;
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => setSearchOpen(true));
    });
  };

  return (
    <>
      <div className="md:hidden" data-mobile-masthead-artwork aria-hidden="true">
        <img
          src="/assets/gt-mobile-header.webp"
          srcSet={MOBILE_MASTHEAD_SRC_SET}
          sizes="100vw"
          alt=""
          width="1774"
          height="887"
          loading="eager"
          fetchPriority="high"
          decoding="async"
          draggable={false}
          data-mobile-masthead-image
        />
      </div>

      <header
        className="sticky top-0 z-50 border-b border-hairline bg-background/95 shadow-[0_10px_30px_-26px_rgba(15,23,42,.8)] backdrop-blur-xl"
        role="banner"
        aria-label="GARHY TECH GT Marketplace navigation"
        data-global-commerce-header
      >
        <div className="hidden md:block">
          <AnnouncementMarquee />
        </div>

        <MobileDeliveryHeader onSearch={openSearch} />

        <div className="mx-auto hidden h-[76px] max-w-7xl items-center gap-3 px-6 md:flex lg:px-8">
          <Logo />

          <div className="mx-auto min-w-0 max-w-2xl flex-1">
            <button
              type="button"
              onClick={openSearch}
              className="group relative flex h-12 w-full items-center rounded-2xl border border-blue-100 bg-white px-4 text-start text-sm shadow-[0_10px_28px_-22px_rgba(23,105,224,.72)] transition-all hover:-translate-y-px hover:border-[#1769e0]/35 hover:shadow-[0_14px_30px_-20px_rgba(23,105,224,.68)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
              aria-label={t("nav.search")}
              data-global-smart-search-trigger
            >
              <Search className="pointer-events-none h-4 w-4 shrink-0 text-neutral-700" />
              <RotatingSearchHint className="ms-3 min-w-0 flex-1" />
              <span className="ms-3 hidden rounded-full bg-[#07162d] px-3 py-1.5 text-[10px] font-black tracking-[0.04em] text-white lg:inline-flex">
                {locale.startsWith("ar") ? "بحث ذكي" : "SMART SEARCH"}
              </span>
            </button>
          </div>

          <div className="ms-auto flex shrink-0 items-center gap-1.5">
            <CountrySwitcher compact />
            <LanguageToggle compact />
            <GtBalanceChip />

            <Link to="/wishlist" className="hidden xl:inline-flex">
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("nav.wishlist")}
                className="relative rounded-full"
              >
                <Heart className="h-4 w-4" />
                {wish.count > 0 ? (
                  <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#1769e0] px-1 text-[9px] font-extrabold text-white">
                    {wish.count}
                  </span>
                ) : null}
              </Button>
            </Link>

            <Link to="/account/notifications" className="hidden xl:inline-flex">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                className="rounded-full"
              >
                <Bell className="h-4 w-4" />
              </Button>
            </Link>

            <button
              id="cart-target"
              type="button"
              onClick={() => cart.setOpen(true)}
              aria-label={t("nav.cart")}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
            >
              <ShoppingBag className="h-4 w-4" />
              {cart.count > 0 ? (
                <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-[#1769e0] px-1 text-[9px] font-extrabold text-white">
                  {cart.count}
                </span>
              ) : null}
            </button>

            <Link
              to="/account"
              className="hidden rounded-full p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30 lg:inline-flex"
              aria-label={t("nav.account")}
              data-global-account-trigger
            >
              <CustomerAvatar size="sm" />
            </Link>

            <div className="hidden xl:block">
              <ThemeToggle />
            </div>
          </div>
        </div>

        <div className="relative hidden border-t border-hairline md:block">
          <div className="mx-auto flex h-11 max-w-7xl items-center gap-1 px-4 sm:px-6 lg:px-8">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className="inline-flex items-center px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
              activeProps={{ className: "text-foreground" }}
            >
              {t("nav.home")}
            </Link>

            <button
              type="button"
              onMouseEnter={() => setMegaOpen(true)}
              onFocus={() => setMegaOpen(true)}
              onClick={() => setMegaOpen((value) => !value)}
              aria-expanded={megaOpen}
              aria-haspopup="menu"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <LayoutGrid className="h-4 w-4" />
              {t("nav.categories")}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`}
              />
            </button>

            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-[#1769e0]"
            >
              <Tag className="h-4 w-4" />
              {t("nav.offers")}
            </Link>

            <Link
              to="/catalog"
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"
            >
              <Sparkles className="h-4 w-4" />
              {t("nav.brands")}
            </Link>

            <span className="ms-auto hidden text-xs text-muted-foreground lg:inline-flex">
              {ui.general.oneStorefront}
            </span>
            <button
              type="button"
              onClick={openHanaPanel}
              aria-haspopup="dialog"
              aria-controls="gt-bot-storefront-dialog"
              data-hana-desktop-trigger
              className="ms-auto inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#1769e0]/20 bg-[#1769e0]/5 px-3 text-xs font-black text-[#1769e0] transition-colors hover:bg-[#1769e0]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30 lg:ms-2"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden />
              Hana AI
            </button>
          </div>
          <MegaMenu open={megaOpen} onClose={() => setMegaOpen(false)} />
        </div>
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
