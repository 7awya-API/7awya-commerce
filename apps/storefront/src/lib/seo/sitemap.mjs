const SITEMAP_ORIGIN = "https://store.garhy.tech";
const CHANGEFREQ_VALUES = new Set([
  "always",
  "hourly",
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "never",
]);

function escapeXml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Serializes a bounded list of canonical public storefront URLs.
 * URLs outside the canonical origin, query strings, fragments, invalid
 * priorities and unsupported change-frequency values fail closed.
 */
export function buildSitemapXml(entries) {
  if (!Array.isArray(entries)) {
    throw new TypeError("Sitemap entries must be an array.");
  }
  if (entries.length > 50_000) {
    throw new RangeError("A sitemap cannot contain more than 50,000 URLs.");
  }

  const seen = new Set();
  const records = [];

  for (const entry of entries) {
    if (!entry || typeof entry.loc !== "string") {
      throw new TypeError("Every sitemap entry must contain a URL.");
    }

    const url = new URL(entry.loc);
    if (
      url.origin !== SITEMAP_ORIGIN ||
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.search ||
      url.hash
    ) {
      throw new TypeError("Sitemap URLs must be canonical HTTPS storefront URLs.");
    }

    if (seen.has(url.href)) continue;
    seen.add(url.href);

    const parts = ["    <loc>" + escapeXml(url.href) + "</loc>"];

    if (entry.changefreq !== undefined) {
      if (!CHANGEFREQ_VALUES.has(entry.changefreq)) {
        throw new TypeError("Unsupported sitemap change frequency.");
      }
      parts.push("    <changefreq>" + entry.changefreq + "</changefreq>");
    }

    if (entry.priority !== undefined) {
      if (
        typeof entry.priority !== "number" ||
        !Number.isFinite(entry.priority) ||
        entry.priority < 0 ||
        entry.priority > 1
      ) {
        throw new RangeError("Sitemap priority must be a number between 0.0 and 1.0.");
      }
      parts.push("    <priority>" + entry.priority.toFixed(1) + "</priority>");
    }

    records.push("  <url>\n" + parts.join("\n") + "\n  </url>");
  }

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...records,
    "</urlset>",
    "",
  ].join("\n");
}
