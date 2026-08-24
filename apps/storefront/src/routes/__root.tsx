// Release-candidate marker: metadata and visual identity are promotion-safe.
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  HeadContent,
  Link,
  Outlet,
  Scripts,
  createRootRouteWithContext,
  useRouter,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";
import nightSurfaceCss from "../night-surface-contract.css?url";
import { GTBotPanel } from "@/components/common/gt-bot-float";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { AppProviders } from "@/components/providers";

const rebrandingPath = "/rebranding/ma-store-to-garhy-tech";
const rebrandingCanonical = "https://garhy.ai/rebranding/ma-store-to-garhy-tech";
const canonicalOrigin = "https://garhy.ai";
const socialImage = `${canonicalOrigin}/assets/garhy-primary-brand.webp`;

function canonicalForPath(pathname?: string) {
  const rawPath = pathname?.startsWith("/") ? pathname : "/";
  if (rawPath === rebrandingPath) return rebrandingCanonical;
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

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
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
        { title: "GARHY TECH | GT Marketplace — تقنية تُلهم. جودة تُوثق." },
        {
          name: "description",
          content:
            "GARHY TECH GT Marketplace منصة عربية ذكية للتسوق والتقنية والمنتجات والخدمات الرقمية، مع تجربة سريعة وواضحة ومساعدة Hana AI ضمن نطاق المتجر.",
        },
        { name: "robots", content: noIndex ? "noindex, nofollow" : "index, follow" },
        { property: "og:title", content: "GARHY TECH — GT Marketplace" },
        {
          property: "og:description",
          content: "تقنية تُلهم. جودة تُوثق. منصة ذكية للتسوق والتقنية والخدمات الرقمية.",
        },
        { property: "og:type", content: "website" },
        { property: "og:site_name", content: "GARHY TECH" },
        { property: "og:locale", content: "ar_SA" },
        { property: "og:url", content: canonicalHref },
        { property: "og:image", content: socialImage },
        { property: "og:image:secure_url", content: socialImage },
        { property: "og:image:type", content: "image/webp" },
        { property: "og:image:width", content: "384" },
        { property: "og:image:height", content: "384" },
        { property: "og:image:alt", content: "GARHY TECH — GT Marketplace" },
        { name: "twitter:card", content: "summary" },
        { name: "twitter:title", content: "GARHY TECH — GT Marketplace" },
        {
          name: "twitter:description",
          content: "تقنية تُلهم. جودة تُوثق. تجربة تسوق ذكية بهوية GARHY TECH.",
        },
        { name: "twitter:image", content: socialImage },
        { name: "twitter:image:alt", content: "GARHY TECH — GT Marketplace" },
      ],
      links: [
        {
          rel: "preload",
          href: "/assets/gt-mobile-header-hd.webp",
          as: "image",
          type: "image/webp",
          media: "(max-width: 767px)",
          imageSrcSet: "/assets/gt-mobile-header.webp 512w, /assets/gt-mobile-header-hd.webp 1774w",
          imageSizes: "100vw",
        },
        { rel: "stylesheet", href: appCss },
        { rel: "stylesheet", href: nightSurfaceCss },
        { rel: "stylesheet", href: "/assets/gt-brand.css" },
        { rel: "manifest", href: "/manifest.webmanifest" },
        { rel: "icon", type: "image/webp", href: "/assets/garhy-primary-brand.webp" },
        {
          rel: "preload",
          href: "/assets/garhy-primary-brand.webp",
          as: "image",
          type: "image/webp",
          media: "(min-width: 768px)",
        },
        { rel: "canonical", href: canonicalHref },
        { rel: "alternate", href: canonicalHref, hrefLang: "x-default" },
        { rel: "alternate", href: canonicalHref, hrefLang: "en" },
        { rel: "alternate", href: canonicalHref, hrefLang: "ar" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=Tajawal:wght@400;500;700;900&display=swap",
          media: "(min-width: 768px)",
        },
      ],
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

          /* The supplied square GARHY TECH artwork is a quiet identity layer on
             the account/auth surface. The artwork itself is never blurred. */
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
            background-image: url("/assets/gt-logo-square-auth.webp");
            background-repeat: no-repeat;
            background-position: 50% 18%;
            background-size: min(74vw, 680px);
            opacity: 0.055;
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

            /* Intentional premium background for the engineered shortcut card. */
            [data-reference-mobile-home] [data-home-hero-card].gt-hero-engineered {
              background:
                radial-gradient(circle at 84% 18%, rgb(80 166 255 / 30%), transparent 34%),
                radial-gradient(circle at 12% 88%, rgb(54 98 209 / 24%), transparent 38%),
                linear-gradient(132deg, #06152f 0%, #0a2e67 54%, #0b58b8 100%) !important;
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

            [data-mobile-masthead-artwork] {
              position: relative;
              isolation: isolate;
              overflow: hidden;
              height: clamp(160px, 50vw, 220px);
              background-color: #eef6ff;
              box-shadow: 0 18px 38px -28px rgb(3 18 47 / 78%);
            }

            [data-mobile-masthead-image] {
              position: absolute;
              inset: 0;
              display: block;
              width: 100%;
              height: 100%;
              object-fit: cover;
              object-position: center center;
              pointer-events: none;
              user-select: none;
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
        <GTBotPanel />
        <MobileBottomNav />
      </AppProviders>
    </QueryClientProvider>
  );
}
