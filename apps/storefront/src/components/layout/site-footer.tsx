import { BrandMark, BrandWordmark } from "@/components/common/brand-mark";
import { Facebook, Instagram } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";
import { policyLinks } from "@/lib/content/store-policies";
import { STORE_DISPLAY_NAME } from "@/lib/brand";

export function SiteFooter() {
  const { t, locale, lang } = useLanguage();
  const policies = policyLinks(lang === "ar" ? "ar" : "en");
  const copy = getMarketExperience(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-16 overflow-hidden bg-neutral-950 text-white" data-site-footer>
      <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_.8fr_.8fr] lg:px-8 lg:py-14">
        <div>
          <Link to="/" className="inline-flex items-center gap-3" aria-label={STORE_DISPLAY_NAME}>
            <BrandMark className="h-12 w-12" />
            <BrandWordmark className="h-10 w-auto text-white" />
          </Link>

          <p className="mt-5 max-w-md text-sm leading-7 text-white/60">{copy.hero.subtitle}</p>
          <div className="mt-5 flex items-center gap-4" aria-label={lang === "ar" ? "حسابات HΛW¥Λ الاجتماعية" : "HΛW¥Λ social accounts"}>
            <a href="https://www.instagram.com/7awya.store?knvt=MTlham43M250YjlsZw==" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-white/75 transition-colors hover:border-brand/50 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              <Instagram className="h-4.5 w-4.5" />
            </a>
            <a href="https://facebook.com/HAWYA.STORE" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="grid h-10 w-10 place-items-center rounded-full border border-white/10 bg-white/5 text-white/75 transition-colors hover:border-brand/50 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
              <Facebook className="h-4.5 w-4.5" />
            </a>
          </div>
        </div>

        <FooterColumn title={t("footer.shop")}>
          <FooterLink to="/catalog">{t("nav.categories")}</FooterLink>
          <FooterLink to="/offers">{t("nav.offers")}</FooterLink>
          <FooterLink to="/brands">{t("nav.brands")}</FooterLink>
          <FooterLink to="/search">{t("nav.search")}</FooterLink>
        </FooterColumn>

        <FooterColumn title={t("account.title")}>
          <FooterLink to="/account">{t("account.overview")}</FooterLink>
          <FooterLink to="/account/orders">{t("account.orders")}</FooterLink>
          <FooterLink to="/wishlist">{t("nav.wishlist")}</FooterLink>
          <FooterLink to="/contact">{t("footer.contact")}</FooterLink>
        </FooterColumn>

        <FooterColumn title={lang === "ar" ? "سياسات المتجر" : "Store policies"}>
          {policies.map((policy) => (
            <Link
              key={policy.slug}
              to="/policies/$page"
              params={{ page: policy.slug }}
              className="text-sm text-white/60 transition-colors hover:text-white"
            >
              {policy.title}
            </Link>
          ))}
        </FooterColumn>
      </div>

      <div className="relative z-10 border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-[11px] font-medium text-white/65 sm:flex-row sm:px-6 lg:px-8">
          <span suppressHydrationWarning>
            © {year} {STORE_DISPLAY_NAME} {t("footer.rights")}.
          </span>
          <span>{STORE_DISPLAY_NAME}</span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[0.18em] text-orange-300">
        {title}
      </h4>
      <div className="flex flex-col gap-3">{children}</div>
    </div>
  );
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link to={to} className="text-sm text-white/60 transition-colors hover:text-white">
      {children}
    </Link>
  );
}
