import { Link } from "@tanstack/react-router";
import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";
import { policyLinks } from "@/lib/content/store-policies";

export function SiteFooter() {
  const { t, locale, lang } = useLanguage();
  const policies = policyLinks(lang === "ar" ? "ar" : "en");
  const copy = getMarketExperience(locale);
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-16 overflow-hidden bg-neutral-950 text-white" data-site-footer>
      <img
        src="/assets/store-identity/01-winged-star.webp"
        alt=""
        width={360}
        height={203}
        loading="lazy"
        decoding="async"
        aria-hidden
        className="pointer-events-none absolute -bottom-7 start-1/2 w-[310px] -translate-x-1/2 object-contain opacity-[0.055] sm:w-[390px]"
      />
      <div className="relative z-10 mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 sm:grid-cols-2 lg:grid-cols-[1.4fr_.8fr_.8fr_.8fr] lg:px-8 lg:py-14">
        <div>
          <Link to="/" className="inline-flex items-center gap-3" aria-label="GARHY Market">
            <img
              src="/assets/garhy-primary-brand.webp"
              alt=""
              aria-hidden="true"
              width={256}
              height={256}
              data-primary-brand-image
              className="h-12 w-12 rounded-xl object-contain shadow-[0_0_0_1px_rgba(59,130,246,0.18),0_6px_22px_rgba(20,80,180,0.18)]"
              loading="lazy"
              decoding="async"
            />
            <span aria-hidden="true">
              <span className="block font-display text-lg font-black tracking-[-0.03em] text-white">
                GARHY <span className="text-blue-300">Market</span>
              </span>
              <span className="mt-1 block text-[9px] font-bold tracking-[0.16em] text-white/65">
                {lang === "ar" ? "من GARHY TECH" : "BY GARHY TECH"}
              </span>
            </span>
          </Link>

          <p className="mt-5 max-w-md text-sm leading-7 text-white/60">{copy.hero.subtitle}</p>
        </div>

        <FooterColumn title={t("footer.shop")}>
          <FooterLink to="/catalog">{t("nav.categories")}</FooterLink>
          <FooterLink to="/catalog">{t("nav.offers")}</FooterLink>
          <FooterLink to="/catalog">{t("nav.brands")}</FooterLink>
          <FooterLink to="/search">{t("nav.search")}</FooterLink>
        </FooterColumn>

        <FooterColumn title={t("account.title")}>
          <FooterLink to="/account">{t("account.overview")}</FooterLink>
          <FooterLink to="/account/orders">{t("account.orders")}</FooterLink>
          <FooterLink to="/wishlist">{t("nav.wishlist")}</FooterLink>
          <FooterLink to="/contact">{t("footer.contact")}</FooterLink>
          <FooterLink to="/rebranding/ma-store-to-garhy-tech">
            {t("footer.about")} · GARHY TECH
          </FooterLink>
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
            © {year} GARHY TECH. {t("footer.rights")}.
          </span>
          <span>GARHY Market · GARHY Native Commerce</span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[0.18em] text-blue-300">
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
