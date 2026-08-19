import { Link } from "@tanstack/react-router";
import {
  Bell,
  ChevronDown,
  Heart,
  LayoutGrid,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  Tag,
  User,
  X,
} from "lucide-react";
import { useState } from "react";
import { AnnouncementMarquee } from "@/components/common/announcement-marquee";
import { LanguageToggle } from "@/components/common/language-toggle";
import { Logo } from "@/components/common/logo";
import { RotatingSearchHint } from "@/components/common/rotating-search-hint";
import { SearchOverlay } from "@/components/common/search-overlay";
import { ThemeToggle } from "@/components/common/theme-toggle";
import { CountrySwitcher } from "@/components/commerce/country-switcher";
import { MegaMenu } from "@/components/layout/mega-menu";
import { Button } from "@/components/ui/button";
import { useCart, useWishlist } from "@/contexts/commerce-context";
import { useLanguage } from "@/hooks/use-language";

export function SiteHeader() {
  const { t, lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const cart = useCart();
  const wish = useWishlist();

  return (
    <>
      <header
        className="sticky top-0 z-50 border-b border-hairline bg-background/95 shadow-sm backdrop-blur-xl"
        role="banner"
        aria-label="GARHY TECH GT Marketplace navigation"
      >
        <AnnouncementMarquee />

        <div className="mx-auto flex h-16 max-w-7xl items-center gap-2 px-4 sm:h-[72px] sm:gap-4 sm:px-6 lg:px-8">
          <Logo />

          <div className="mx-auto hidden min-w-0 max-w-2xl flex-1 md:block">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="group relative flex h-11 w-full items-center rounded-full border border-hairline bg-surface px-4 text-start text-sm transition-all hover:border-gold/50 hover:bg-background hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/30"
              aria-label={t("nav.search")}
            >
              <Search className="pointer-events-none h-4 w-4 shrink-0 text-muted-foreground" />
              <RotatingSearchHint className="ms-3 min-w-0 flex-1" />
              <span className="ms-3 hidden rounded-full bg-neutral-950 px-3 py-1.5 text-[11px] font-bold text-white lg:inline-flex dark:bg-amber-300 dark:text-neutral-950">
                {t("nav.search")}
              </span>
            </button>
          </div>

          <div className="ms-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
            <div className="hidden lg:block">
              <CountrySwitcher compact />
            </div>

            <Link to="/wishlist" className="hidden lg:inline-flex">
              <Button
                variant="ghost"
                size="icon"
                aria-label={t("nav.wishlist")}
                className="relative"
              >
                <Heart className="h-4 w-4" />
                {wish.count > 0 && (
                  <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-extrabold text-neutral-950">
                    {wish.count}
                  </span>
                )}
              </Button>
            </Link>

            <Link to="/account/notifications" className="hidden lg:inline-flex">
              <Button variant="ghost" size="icon" aria-label="Notifications">
                <Bell className="h-4 w-4" />
              </Button>
            </Link>

            <button
              id="cart-target"
              type="button"
              onClick={() => cart.setOpen(true)}
              aria-label={t("nav.cart")}
              className="relative hidden h-9 w-9 items-center justify-center rounded-md text-foreground transition-colors hover:bg-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/30 md:inline-flex"
            >
              <ShoppingBag className="h-4 w-4" />
              {cart.count > 0 && (
                <span className="absolute -end-0.5 -top-0.5 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[9px] font-extrabold text-neutral-950">
                  {cart.count}
                </span>
              )}
            </button>

            <Link to="/account" className="hidden lg:inline-flex">
              <Button variant="ghost" size="icon" aria-label={t("nav.account")}>
                <User className="h-4 w-4" />
              </Button>
            </Link>

            <div className="hidden lg:block">
              <LanguageToggle />
            </div>
            <div className="lg:hidden">
              <LanguageToggle compact />
            </div>
            <ThemeToggle />

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setOpen((value) => !value)}
              aria-label="Menu"
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>
        </div>

        <div className="px-4 pb-3 sm:px-6 md:hidden">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex h-11 w-full items-center rounded-full border border-hairline bg-surface px-4 text-start shadow-sm transition-all hover:border-gold/45 hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/30"
            aria-label={t("nav.search")}
          >
            <Search className="h-4 w-4 shrink-0 text-muted-foreground" />
            <RotatingSearchHint className="ms-3 min-w-0 flex-1 text-sm" />
          </button>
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
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-semibold text-gold transition-colors"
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
              {lang === "ar"
                ? "واجهة واحدة · WordPress + WooCommerce"
                : "One storefront · WordPress + WooCommerce"}
            </span>
          </div>
          <MegaMenu open={megaOpen} onClose={() => setMegaOpen(false)} />
        </div>

        {open && (
          <div className="border-t border-hairline bg-background md:hidden">
            <nav className="mx-auto grid max-w-7xl grid-cols-2 gap-1 px-4 py-3">
              {[
                { to: "/", label: t("nav.home"), exact: true },
                { to: "/catalog", label: t("nav.categories") },
                { to: "/catalog", label: t("nav.offers") },
                { to: "/catalog", label: t("nav.brands") },
                { to: "/wishlist", label: t("nav.wishlist") },
                { to: "/account", label: t("nav.account") },
              ].map((item) => (
                <Link
                  key={`${item.to}-${item.label}`}
                  to={item.to}
                  activeOptions={{ exact: item.exact }}
                  onClick={() => setOpen(false)}
                  className="rounded-xl px-3 py-3 text-sm font-semibold transition-colors hover:bg-surface"
                >
                  {item.label}
                </Link>
              ))}
              <div className="col-span-2 mt-1 flex items-center justify-between border-t border-hairline pt-3">
                <span className="text-xs font-semibold text-muted-foreground">
                  {lang === "ar" ? "لغة الواجهة" : "Interface language"}
                </span>
                <LanguageToggle />
              </div>
            </nav>
          </div>
        )}
      </header>

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
