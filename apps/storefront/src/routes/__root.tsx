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
import { GTBotFloat } from "@/components/common/gt-bot-float";
import { WhatsAppFloat } from "@/components/common/whatsapp-float";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";
import { AppProviders } from "@/components/providers";

const rebrandingPath = "/rebranding/ma-store-to-garhy-tech";
const rebrandingCanonical = "https://garhy.ai/rebranding/ma-store-to-garhy-tech";
const canonicalOrigin = "https://garhy.ai";
const socialImage = `${canonicalOrigin}/assets/og-garhy-tech.jpg`;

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
    const pathname = matches[matches.length - 1]?.pathname;
    const canonicalHref = pathname === rebrandingPath ? rebrandingCanonical : canonicalOrigin;

    return {
      meta: [
        { charSet: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { name: "theme-color", content: "#1267f3" },
        { title: "GARHY TECH | GT Marketplace — تقنية تُلهم. جودة تُوثق." },
        {
          name: "description",
          content:
            "GARHY TECH GT Marketplace منصة عربية ذكية للتسوق والتقنية والمنتجات والخدمات الرقمية، مع تجربة سريعة وواضحة ومساعدة Hana AI ضمن نطاق المتجر.",
        },
        // The canonical document is production-indexable. Preview deployments remain
        // fail-closed through host-scoped X-Robots-Tag and no-store response headers
        // in apps/storefront/vercel.json, so the same tested artifact can be promoted
        // without rebuilding or mutating application metadata after approval.
        { name: "robots", content: "index, follow" },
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
        { property: "og:image:type", content: "image/jpeg" },
        { property: "og:image:width", content: "1200" },
        { property: "og:image:height", content: "630" },
        { property: "og:image:alt", content: "GARHY TECH — GT Marketplace" },
        { name: "twitter:card", content: "summary_large_image" },
        { name: "twitter:title", content: "GARHY TECH — GT Marketplace" },
        {
          name: "twitter:description",
          content: "تقنية تُلهم. جودة تُوثق. تجربة تسوق ذكية بهوية GARHY TECH.",
        },
        { name: "twitter:image", content: socialImage },
        { name: "twitter:image:alt", content: "GARHY TECH — GT Marketplace" },
      ],
      links: [
        { rel: "stylesheet", href: appCss },
        { rel: "stylesheet", href: "/assets/gt-brand.css" },
        { rel: "manifest", href: "/manifest.webmanifest" },
        { rel: "icon", type: "image/webp", href: "/assets/garhy-tech-logo.webp" },
        {
          rel: "preload",
          href: "/assets/garhy-tech-logo.webp",
          as: "image",
          type: "image/webp",
        },
        {
          rel: "preload",
          href: "/assets/gt-hero-emblem.webp",
          as: "image",
          type: "image/webp",
        },
        { rel: "canonical", href: canonicalHref },
        { rel: "alternate", href: canonicalHref, hrefLang: "x-default" },
        { rel: "alternate", href: canonicalHref, hrefLang: "en" },
        { rel: "alternate", href: canonicalHref, hrefLang: "ar" },
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=Tajawal:wght@400;500;700;900&display=swap",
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
    // The deterministic first commerce market is Saudi Arabia. Match the SSR
    // document language/direction to the same ar-SA state used by i18n so the
    // first paint does not lay out LTR and then move the entire page during hydration.
    <html lang="ar-SA" dir="rtl" suppressHydrationWarning>
      <head>
        <HeadContent />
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
        <GTBotFloat />
        <WhatsAppFloat />
        <MobileBottomNav />
      </AppProviders>
    </QueryClientProvider>
  );
}
