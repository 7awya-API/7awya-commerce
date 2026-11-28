import { createFileRoute } from "@tanstack/react-router";

const ORIGIN = "https://store.garhy.tech";
const PAGE_SIZE = 100;
const MAX_PRODUCTS = 5000;

function xmlEscape(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

export const Route = createFileRoute("/sitemap-products.xml")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const commerce = await import("@/lib/commerce/native-commerce.server");
          const first = await commerce.listNativeProducts({
            segment: "all",
            limit: PAGE_SIZE,
            offset: 0,
          });
          const products = [...first.products];
          const total = Math.min(first.total, MAX_PRODUCTS);

          for (let offset = PAGE_SIZE; offset < total; offset += PAGE_SIZE) {
            const page = await commerce.listNativeProducts({
              segment: "all",
              limit: Math.min(PAGE_SIZE, total - offset),
              offset,
            });
            if (!page.products.length) break;
            products.push(...page.products);
          }

          const urls = products
            .filter((product) => product.slug.trim().length > 0)
            .map((product) => {
              const loc = xmlEscape(`${ORIGIN}/product/${encodeURIComponent(product.slug)}`);
              return `  <url><loc>${loc}</loc></url>`;
            })
            .join("\n");

          const xml = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
            urls,
            "</urlset>",
          ].join("\n");

          return new Response(xml, {
            headers: {
              "content-type": "application/xml; charset=utf-8",
              "cache-control": "public, max-age=300, s-maxage=1800, stale-while-revalidate=3600",
              "x-robots-tag": "noindex",
            },
          });
        } catch {
          return new Response("Product sitemap temporarily unavailable.", {
            status: 503,
            headers: {
              "content-type": "text/plain; charset=utf-8",
              "cache-control": "no-store",
            },
          });
        }
      },
    },
  },
});
