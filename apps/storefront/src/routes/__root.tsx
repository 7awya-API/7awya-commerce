import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useRouter,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { type ReactNode } from "react";

import appCss from "../styles.css?url";
import brandCss from "../brand/gt-brand.css?url";
import { AppProviders } from "@/components/providers";
import { WhatsAppFloat } from "@/components/common/whatsapp-float";
import { MobileBottomNav } from "@/components/layout/mobile-bottom-nav";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold">404</p>
        <h1 className="mt-4 font-display text-4xl font-semibold">Page not found</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          الصفحة التي تبحث عنها غير متاحة حاليًا. The page you're looking for doesn't exist.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:opacity-90"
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
        <h1 className="font-display text-2xl font-semibold">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">Please try refreshing the page.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            Try again
          </button>
          <a href="/" className="rounded-md border border-input px-4 py-2 text-sm font-medium">
            Go home
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "GT Marketplace | GARHY TECH" },
      {
        name: "description",
        content:
          "GT Marketplace من GARHY TECH — واجهة المتجر الرسمية للتصفح والشراء وإدارة الحساب باللغة العربية والإنجليزية.",
      },
      { name: "robots", content: "index, follow" },
      { property: "og:title", content: "GT Marketplace | GARHY TECH" },
      {
        property: "og:description",
        content:
          "GT Marketplace من GARHY TECH — تجربة متجر رقمية عربية أولًا مع دعم واجهات عربية وإنجليزية.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "GT Marketplace" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:title", content: "GT Marketplace | GARHY TECH" },
      {
        name: "twitter:description",
        content:
          "واجهة GT Marketplace الرسمية من GARHY TECH للتصفح والشراء وإدارة الحساب.",
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "stylesheet", href: brandCss },
      { rel: "icon", type: "image/webp", href: "/assets/gt-marketplace-brand-96.webp" },
      { rel: "canonical", href: "https://garhy.ai" },
      { rel: "alternate", href: "https://garhy.ai", hrefLang: "x-default" },
      { rel: "alternate", href: "https://garhy.ai", hrefLang: "en" },
      { rel: "alternate", href: "https://garhy.ai", hrefLang: "ar" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&family=Inter:wght@400;500;600;700&family=Tajawal:wght@400;500;700;900&display=swap",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  // suppressHydrationWarning on <html> because LangSync updates lang/dir
  // client-side via useEffect after hydration (i18n language detection).
  // Default to "en"/"ltr" to match the SSR i18n fallback language.
  return (
    <html lang="en" dir="ltr" suppressHydrationWarning>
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
        <WhatsAppFloat />
        <MobileBottomNav />
      </AppProviders>
    </QueryClientProvider>
  );
}
