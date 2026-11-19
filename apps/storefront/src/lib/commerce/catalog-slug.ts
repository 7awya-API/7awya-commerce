const CATALOG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Reject malformed route parameters and template placeholders before catalog queries run. */
export function isValidCatalogSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 80 && CATALOG_SLUG_PATTERN.test(value);
}

/** Turn a validated URL slug into a readable SEO label. */
export function formatCatalogSlug(value: string): string {
  return value
    .split("-")
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1))
    .join(" ");
}
