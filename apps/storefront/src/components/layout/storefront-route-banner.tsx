import { useRouterState } from "@tanstack/react-router";

import { useLanguage } from "@/hooks/use-language";

function bannerCopy(pathname: string, arabic: boolean) {
  if (pathname === "/cart") {
    return arabic
      ? { title: "BOXY — الصندوق", subtitle: "اختياراتك محفوظة وجاهزة لإتمام الطلب." }
      : {
          title: "BOXY — Your picks, packed.",
          subtitle: "Everything you chose, ready for secure checkout.",
        };
  }
  if (pathname.startsWith("/checkout")) {
    return arabic
      ? { title: "إتمام طلبك بأمان", subtitle: "راجع المنتجات والتوصيل والدفع قبل التأكيد." }
      : {
          title: "Secure checkout",
          subtitle: "Review your items, delivery and payment before confirming.",
        };
  }
  if (pathname.startsWith("/product/")) {
    return arabic
      ? { title: "اختيارك القادم يبدأ هنا", subtitle: "تفاصيل واضحة وتجربة شراء أكثر سهولة." }
      : {
          title: "Your next pick starts here",
          subtitle: "Clear product details and a smoother buying experience.",
        };
  }
  if (pathname.startsWith("/catalog")) {
    return arabic
      ? { title: "اكتشف أقسام HΛW¥Λ", subtitle: "تقنية، إلكترونيات، منتجات مختارة وأكثر." }
      : {
          title: "Explore HΛW¥Λ categories",
          subtitle: "Technology, electronics, selected products and more.",
        };
  }
  if (pathname.startsWith("/search")) {
    return arabic
      ? { title: "ابحث عن اختيارك", subtitle: "استخدم البحث الذكي للوصول إلى المنتج المناسب." }
      : { title: "Find your next pick", subtitle: "Use smart search to reach the right product." };
  }
  if (pathname.startsWith("/account")) {
    return arabic
      ? { title: "حسابك في HΛW¥Λ", subtitle: "طلباتك وعناوينك وتفضيلاتك في مكان واحد." }
      : {
          title: "Your HΛW¥Λ account",
          subtitle: "Orders, addresses and preferences in one place.",
        };
  }
  if (
    pathname.startsWith("/auth") ||
    pathname.startsWith("/otp") ||
    pathname.includes("password")
  ) {
    return arabic
      ? { title: "مرحبًا بك في HΛW¥Λ", subtitle: "دخول آمن إلى تجربة تسوقك." }
      : { title: "Welcome to HΛW¥Λ", subtitle: "Secure access to your shopping experience." };
  }
  return arabic
    ? { title: "عالم HΛW¥Λ × GΛRH¥ TΞCH", subtitle: "اختياراتك، في تجربة واحدة متكاملة." }
    : {
        title: "HΛW¥Λ × GΛRH¥ TΞCH",
        subtitle: "Your picks, packed into one connected experience.",
      };
}

export function StorefrontRouteBanner() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const { locale } = useLanguage();
  const arabic = locale.toLowerCase().startsWith("ar");

  if (pathname === "/" || pathname === "/cart" || pathname.startsWith("/admin")) return null;

  const copy = bannerCopy(pathname, arabic);

  return (
    <section
      className="relative isolate mx-auto w-full max-w-[1600px] overflow-hidden border-b border-white/10 bg-[#080d15]"
      aria-label={arabic ? "هوية متجر HΛW¥A" : "HΛW¥A storefront identity"}
      data-storefront-route-banner
    >
      <div className="relative min-h-[126px] sm:min-h-[156px]">
        <img
          src="/assets/banners/hawiya-port-orange.svg"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050a12] via-[#07101c]/85 to-[#07101c]/25" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080d15]/70 via-transparent to-transparent" />
        <div className="relative z-10 mx-auto flex min-h-[126px] max-w-7xl items-center px-4 py-5 sm:min-h-[156px] sm:px-6 lg:px-8">
          <div className="max-w-[min(76%,680px)]" dir={arabic ? "rtl" : "ltr"}>
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-400/30 bg-[#101a28]/80 px-3 py-1 text-[9px] font-black tracking-[.2em] text-orange-300 shadow-[0_0_24px_rgba(255,118,33,.16)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff7621] shadow-[0_0_12px_#ff7621]" />
              HΛW¥Λ × GΛRH¥ TΞCH
            </span>
            <h1 className="mt-2 text-xl font-black leading-tight text-white drop-shadow sm:text-2xl">
              {copy.title}
            </h1>
            <p className="mt-1 text-[10px] font-semibold leading-5 text-white/75 sm:text-xs">
              {copy.subtitle}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
