import { Link } from "@tanstack/react-router";
import { Mail, MessageCircle, Phone } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export function SiteFooter() {
  const { t, lang } = useLanguage();
  const year = new Date().getFullYear();
  const ar = lang === "ar";

  return (
    <footer className="mt-16 bg-neutral-950 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.4fr_.8fr_.8fr] lg:px-8 lg:py-14">
        <div>
          <Link
            to="/"
            className="inline-flex items-center gap-3"
            aria-label="GARHY TECH GT Marketplace"
          >
            <img
              src="/assets/garhy-tech-logo.webp"
              alt="GARHY TECH GT"
              width={128}
              height={128}
              className="h-12 w-12 rounded-full object-cover shadow-[0_0_0_1px_rgba(59,130,246,0.18),0_6px_22px_rgba(20,80,180,0.18)]"
              loading="lazy"
              decoding="async"
            />
            <span>
              <span className="block font-display text-lg font-black tracking-[-0.03em] text-white">
                GARHY <span className="text-amber-300">TECH</span>
              </span>
              <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.22em] text-white/45">
                GT Marketplace
              </span>
            </span>
          </Link>

          <p className="mt-5 max-w-md text-sm leading-7 text-white/60">
            {ar
              ? "واجهة متجر ثنائية اللغة من GARHY TECH، متصلة بـ WordPress وWooCommerce لإدارة المنتجات والتجارة من مصدر واحد."
              : "A bilingual GARHY TECH storefront designed to connect WordPress and WooCommerce as the single commerce source."}
          </p>

          <div className="mt-6 grid gap-2.5 text-sm sm:max-w-md sm:grid-cols-2">
            <a
              href="mailto:hello@garhy.ai"
              className="inline-flex items-center gap-2 text-white/65 transition-colors hover:text-amber-300"
              dir="ltr"
            >
              <Mail className="h-4 w-4 text-amber-300" aria-hidden /> hello@garhy.ai
            </a>
            <a
              href="tel:+201222339088"
              className="inline-flex items-center gap-2 text-white/65 transition-colors hover:text-amber-300"
              dir="ltr"
            >
              <Phone className="h-4 w-4 text-amber-300" aria-hidden /> +201222339088
            </a>
            <a
              href="https://wa.me/201222339088"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-white/65 transition-colors hover:text-white"
              dir="ltr"
            >
              <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
            </a>
          </div>
        </div>

        <FooterColumn title={ar ? "المتجر" : "Shop"}>
          <FooterLink to="/catalog">{t("nav.categories")}</FooterLink>
          <FooterLink to="/catalog">{t("nav.offers")}</FooterLink>
          <FooterLink to="/catalog">{t("nav.brands")}</FooterLink>
          <FooterLink to="/search">{t("nav.search")}</FooterLink>
        </FooterColumn>

        <FooterColumn title={ar ? "الحساب والدعم" : "Account & support"}>
          <FooterLink to="/account">{t("account.overview")}</FooterLink>
          <FooterLink to="/account/orders">{t("account.orders")}</FooterLink>
          <FooterLink to="/wishlist">{t("nav.wishlist")}</FooterLink>
          <FooterLink to="/contact">{t("footer.contact")}</FooterLink>
          <FooterLink to="/rebranding/ma-store-to-garhy-tech">
            {ar ? "إعلان إعادة التسمية الرسمي" : "Official rebranding announcement"}
          </FooterLink>
        </FooterColumn>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 py-5 text-[11px] font-medium text-white/45 sm:flex-row sm:px-6 lg:px-8">
          <span suppressHydrationWarning>
            © {year} GARHY TECH. {t("footer.rights")}.
          </span>
          <span>GT Marketplace · WordPress + WooCommerce</span>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h4 className="mb-4 text-xs font-extrabold uppercase tracking-[0.18em] text-amber-300">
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
