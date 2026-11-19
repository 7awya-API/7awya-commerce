const CATALOG_SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Reject malformed route parameters and template placeholders before catalog queries run. */
export function isValidCatalogSlug(value: unknown): value is string {
  return typeof value === "string" && value.length <= 80 && CATALOG_SLUG_PATTERN.test(value);
}
