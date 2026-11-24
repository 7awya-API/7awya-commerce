// Release-candidate marker: metadata and visual identity are promotion-safe.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";
import nightSurfaceCss from "../night-surface-contract.css?url";
import { HANA_FACE_CSS } from "@/components/hana/hana-face";
import { DeferredGlobalUI } from "@/components/layout/deferred-global-ui";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { AppProviders } from "@/components/providers";

const canonicalOrigin = "https://store.garhy.tech";
// Bump ?v= whenever the card changes so Facebook/WhatsApp/X drop their cached copy.
const socialImage = `${canonicalOrigin}/og.png?v=2`;

const SITE_TITLE = "Hawiya Store | متجر إلكتروني للتقنية والمنتجات المحلية والدولية";
const SITE_DESCRIPTION =
  "Hawiya Store من GARHY TECH: تسوّق الهواتف واللابتوبات والأجهزة المنزلية والأزياء والعطور بأسعار موثّقة، مع شحن محلي ودولي ودفع آمن في الخليج ومصر.";
const SITE_KEYWORDS = [
  "Hawiya Store",
  "حاوية ستور",
  "GARHY TECH",
  "متجر إلكتروني",
  "تسوق أونلاين",
  "شراء اونلاين",
  "إلكترونيات",
  "هواتف ذكية",
  "لابتوب",
  "أجهزة منزلية",
  "أزياء",
  "عطور",
  "شحن دولي",
  "الدفع عند الاستلام",
  "السعودية",
  "الإمارات",
  "عمان",
  "مصر",
  "online store",
  "electronics",
].join(", ");

const STRUCTURED_DATA = JSON.stringify([
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${canonicalOrigin}/#organization`,
    name: "Hawiya Store",
    alternateName: ["Hawiya Store by GARHY TECH", "حاوية ستور"],
    url: canonicalOrigin,
    logo: `${canonicalOrigin}/favicon-96.png`,
    image: socialImage,
    parentOrganization: { "@type": "Organization", name: "GARHY TECH", url: "https://garhy.tech" },
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${canonicalOrigin}/#website`,
    name: "Hawiya Store",
    alternateName: "حاوية ستور",
    url: canonicalOrigin,
    inLanguage: ["ar", "en"],
    publisher: { "@id": `${canonicalOrigin}/#organization` },
  },
]);

function canonicalForPath(pathname?: string) {
  const rawPath = pathname?.startsWith("/") ? pathname : "/";
  if (rawPath === "/") return canonicalOrigin;
  const normalizedPath = rawPath.replace(/\/+$/, "") || "/";
  return `${canonicalOrigin}${normalizedPath}`;
}

function shouldNoIndex(pathname?: string) {
  const path = pathname?.startsWith("/") ? pathname : "/";
  return (
    path === "/auth" ||
    path === "/cart" ||
    path === "/checkout" ||
    path === "/search" ||
    path === "/wishlist" ||
    path.startsWith("/account") ||
    path.startsWith("/admin")
  );
}

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="text-xs font-extrabold uppercase tracking-[0.3em] text-brand">404</p>
        <h1 className="mt-4 font-display text-4xl font-black">Page not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          الصفحة التي تبحث عنها غير متاحة حاليًا. The page you're looking for doesn't exist.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Home / الرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-2xl font-black">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">Please try refreshing the page.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground"
          >
            Try again
          </button>
          <a href="/" className="rounded-xl border border-input px-4 py-2 text-sm font-bold">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: ({ matches }) => {
    const pathname = matches[matches.length - 1]?.pathname ?? "/";
    const canonicalHref = canonicalForPath(pathname);
    const noIndex = shouldNoIndex(pathname);

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
        { name: "theme-color", content: "#1769e0" },
        { title: SITE_TITLE },
        { name: "description", content: SITE_DESCRIPTION },
        { name: "keywords", content: SITE_KEYWORDS },
        { name: "application-name", content: "Hawiya Store" },
        { name: "apple-mobile-web-app-title", content: "Hawiya" },
        { name: "robots", content: noIndex ? "noindex, nofollow" : "index, follow, max-image-preview:large" },
        { property: "og:title", content: "Hawiya Store — تقنية تُلهم. جودة تُوثق." },
        { property: "og:description", content: SITE_DESCRIPTION },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "Hawiya Store" },
        { property: "og:locale", content: "ar_SA" },
        { property: "og:locale:alternate", content: "en_US" },
        { property: "og:url", content: canonicalHref },
        { property: "og:image", content: socialImage },
        { property: "og:image:secure_url", content: socialImage },
        { property: "og:image:type", content: "image/png" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "Hawiya Store by GARHY TECH" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "Hawiya Store — تقنية تُلهم. جودة تُوثق." },
        { name: "twitter:description", content: SITE_DESCRIPTION },
        { name: "twitter:image", content: socialImage },
        { name: "twitter:image:alt", content: "Hawiya Store by GARHY TECH" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "stylesheet", href: nightSurfaceCss },
        { rel: "stylesheet", href: "/assets/gt-brand.css" },
        { rel: "manifest", href: "/manifest.webmanifest" },
        { rel: "icon", type: "image/svg+xml", href: "/brand/hawiya-symbol.svg" },
        { rel: "icon", type: "image/png", sizes: "96x96", href: "/favicon-96.png" },
        { rel: "shortcut icon", href: "/favicon.ico" },
        { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
        { rel: "canonical", href: canonicalHref },
        { rel: "alternate", href: canonicalHref, hrefLang: "x-default" },
        { rel: "alternate", href: canonicalHref, hrefLang: "en" },
        { rel: "alternate", href: canonicalHref, hrefLang: "ar" },
      ],
      scripts: [{ type: "application/ld+json", children: STRUCTURED_DATA }],
    };
  },
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ar-SA" dir="rtl" suppressHydrationWarning>
      <head>
        <HeadContent />
        <style>{HANA_FACE_CSS}</style>
        <style>{`
          /* Search and other primary modal surfaces avoid full-screen backdrop
             filtering. This preserves the same geometry while removing an
             expensive compositor operation from the critical interaction path. */
          [role="dialog"][aria-modal="true"] {
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
          }

          [role="dialog"][aria-modal="true"] > .glass-strong {
            background: color-mix(in srgb, var(--background) 97%, transparent) !important;
            backdrop-filter: none !important;
            -webkit-backdrop-filter: none !important;
          }

          /* Keep account/auth identity coherent using the Hawiya Store brand mark.
             The artwork itself is never blurred. */
          [data-reference-account-guest] {
            position: relative;
            isolation: isolate;
            overflow: hidden;
          }

          [data-reference-account-guest]::before {
            content: "";
            position: absolute;
            inset: 0;
            z-index: 0;
            pointer-events: none;
            background-image: url("/brand/hawiya-symbol.svg");
            background-repeat: no-repeat;
            background-position: 50% 18%;
            background-size: min(46vw, 320px);
            opacity: 0.045;
          }

          [data-reference-account-guest] > * {
            position: relative;
            z-index: 1;
          }

          @media (max-width: 767px) {
            [data-reference-mobile-categories] section,
            [data-reference-mobile-categories] section [style*="opacity"] {
              opacity: 1 !important;
              transform: none !important;
            }

            [data-reference-mobile-home] [data-home-auto-hero] {
              -webkit-touch-callout: none;
              user-select: none;
            }

            /* Keep every hero card on a stable, crisp compositor surface. */
            [data-reference-mobile-home] [data-home-hero-card] {
              border: 1px solid rgb(255 255 255 / 24%) !important;
              background: linear-gradient(
                132deg,
                rgb(2 15 42 / 56%) 0%,
                rgb(5 35 82 / 46%) 58%,
                rgb(8 57 122 / 38%) 100%
              ) !important;
              box-shadow:
                inset 0 1px 0 rgb(255 255 255 / 16%),
                0 16px 36px -26px rgb(1 10 30 / 82%) !important;
              backdrop-filter: none !important;
              -webkit-backdrop-filter: none !important;
            }

            /* Intentional premium background for the engineered shortcut card. */
            [data-reference-mobile-home] [data-home-hero-card].gt-hero-engineered {
              background:
                radial-gradient(circle at 84% 18%, rgb(80 166 255 / 30%), transparent 34%),
                radial-gradient(circle at 12% 88%, rgb(54 98 209 / 24%), transparent 38%),
                linear-gradient(132deg, #06152f 0%, #0a2e67 54%, #0b58b8 100%) !important;
            }

            [data-reference-mobile-home] [data-home-hero-card] h1,
            [data-reference-mobile-home] [data-home-hero-card] p,
            [data-reference-mobile-home] [data-home-hero-card] span {
              text-shadow: 0 1px 8px rgb(0 10 32 / 72%);
            }

            [data-reference-mobile-home] [data-home-hero-card] > span[aria-hidden] {
              display: none !important;
            }

            [data-reference-mobile-home] [data-home-banner-media-slot] > div {
              background: rgb(5 30 72 / 34%) !important;
              backdrop-filter: none !important;
              -webkit-backdrop-filter: none !important;
            }

            /* The mobile hero is navigation by swipe/dots. Remove the redundant
               CTA (including “ابدأ التسوق / Start shopping”) from rendering and
               the accessibility tree without altering the card geometry. */
            [data-reference-mobile-home] [data-home-hero-card] a {
              display: none !important;
            }

            [data-reference-mobile-header] {
              overflow: visible !important;
              padding-top: 8px !important;
              background: var(--background) !important;
              background-image: none !important;
              box-shadow: 0 10px 26px -24px rgb(15 23 42 / 52%) !important;
              backdrop-filter: none !important;
              -webkit-backdrop-filter: none !important;
            }

            [data-reference-mobile-header]::before,
            [data-reference-mobile-header]::after {
              content: none !important;
              display: none !important;
            }

            html.sunset [data-reference-mobile-header] [data-language-active="true"],
            html[data-gt-appearance="sunset"]
              [data-reference-mobile-header]
              [data-language-active="true"] {
              color: #0f56bd !important;
            }

            html.night [data-reference-mobile-header] [data-language-active="true"],
            html[data-gt-appearance="night"]
              [data-reference-mobile-header]
              [data-language-active="true"] {
              color: #79b8ff !important;
            }
          }
        `}</style>
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  return (
    <QueryClientProvider client={queryClient}>
      <AppProviders>
        <Outlet />
        <DeferredGlobalUI />
        <MobileBottomNav />
      </AppProviders>
    </QueryClientProvider>
  );
}
