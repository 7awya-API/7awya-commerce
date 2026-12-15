import { createFileRoute } from "@tanstack/react-router";

import { buildSitemapXml, type SitemapEntry } from "@/lib/seo/sitemap.mjs";

const ORIGIN = "https://store.garhy.tech";
const MAX_URLS = 50_000;
const PAGE_SIZE = 100;

const BASE_ENTRIES: SitemapEntry[] = [
  { loc: ORIGIN + "/", changefreq: "weekly", priority: 1.0 },
  { loc: ORIGIN + "/catalog", changefreq: "weekly", priority: 0.9 },
  { loc: ORIGIN + "/contact", changefreq: "monthly", priority: 0.7 },
  { loc: ORIGIN + "/policies/shipping", changefreq: "monthly", priority: 0.5 },
  { loc: ORIGIN + "/policies/returns", changefreq: "monthly", priority: 0.5 },
  { loc: ORIGIN + "/policies/faq", changefreq: "monthly", priority: 0.5 },
  { loc: ORIGIN + "/policies/terms", changefreq: "monthly", priority: 0.5 },
  { loc: ORIGIN + "/policies/privacy", changefreq: "monthly", priority: 0.5 },
];

function isExplicitProductionRuntime(): boolean {
  const runtime = (process.env.GT_RUNTIME_ENV || "").trim().toLowerCase();
  if (runtime) return runtime === "production";

  const vercel = (process.env.VERCEL_ENV || "").trim().toLowerCase();
  if (vercel) return vercel === "production";

  const pagesBranch = (process.env.CF_PAGES_BRANCH || "").trim();
  if (pagesBranch) return pagesBranch === "main";

  // Missing/unknown environment metadata must never be treated as Production.
  return false;
}

function sitemapResponse(body: string, preview: boolean): Response {
  return new Response(body, {
    status: 200,
    headers: {
      "content-type": "application/xml; charset=utf-8",
      "cache-control": preview
        ? "no-store"
        : "public, max-age=300, s-maxage=300, stale-while-revalidate=3600",
      "x-content-type-options": "nosniff",
      ...(preview ? { "x-robots-tag": "noindex, nofollow" } : {}),
    },
  });
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          // Keep database/service-role commerce code inside the server handler.
          const { listNativeCategories, listNativeProducts } = await import(
            "@/lib/commerce/native-commerce.server"
          );
          const preview = !isExplicitProductionRuntime();

          // Never expose QA fixture catalogues in a public search sitemap.
          const entries: SitemapEntry[] = [...BASE_ENTRIES];

          if (!preview) {
            const categories = await listNativeCategories();
            for (const category of categories) {
              entries.push({
                loc: ORIGIN + "/catalog/" + category.slug,
                changefreq: "weekly",
                priority: 0.8,
              });
            }

            let offset = 0;
            while (true) {
              const page = await listNativeProducts({
                segment: "all",
                limit: PAGE_SIZE,
                offset,
              });

              if (page.products.length === 0) break;

              for (const product of page.products) {
                entries.push({
                  loc: ORIGIN + "/product/" + product.slug,
                  changefreq: "weekly",
                  priority: 0.7,
                });
                if (entries.length > MAX_URLS) {
                  throw new RangeError(
                    "The public catalogue exceeds the single-file sitemap limit; sitemap sharding is required.",
                  );
                }
              }

              offset += page.products.length;
              if (page.products.length < PAGE_SIZE) break;
            }
          }

          return sitemapResponse(buildSitemapXml(entries), preview);
        } catch (error) {
          // Do not return a partial sitemap: it would silently hide public
          // inventory from crawlers and could misrepresent catalogue state.
          console.error("[storefront.sitemap] generation failed", {
            errorType: error instanceof Error ? error.name : "unknown",
          });

          return new Response("Sitemap temporarily unavailable.\n", {
            status: 503,
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": "no-store",
              "retry-after": "60",
              "x-robots-tag": "noindex, nofollow",
              "x-content-type-options": "nosniff",
            },
          });
        }
      },
    },
  },
});
