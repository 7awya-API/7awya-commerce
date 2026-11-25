/**
 * Single source of truth for customer-facing brand names.
 * Internal identifiers (commerce_* tables, GARHY_COMMERCE:* error codes,
 * package names) intentionally keep their historical names.
 */
export const STORE_NAME = "Hawiya Store";
export const STORE_PUBLISHER = "GARHY TECH";
export const STORE_BYLINE = `by ${STORE_PUBLISHER}`;
export const ASSISTANT_NAME = "HANA Market";

/** Retired storefront names that must never reappear in shopper-facing copy. */
export const RETIRED_STORE_NAMES = [
  "GARHY Market",
  "GT Marketplace",
  "GARHY Store",
  "GARHYMarket",
  "SUPER Store",
  "SUPER STORE",
] as const;

export function pageTitle(section?: string): string {
  return section ? `${section} — ${STORE_NAME}` : STORE_NAME;
}
