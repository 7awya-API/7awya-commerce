/**
 * Single source of truth for customer-facing brand names.
 * Internal identifiers intentionally retain their historical names.
 */
export const STORE_NAME = "HΛW¥Λ";
export const STORE_DISPLAY_NAME = "HΛW¥Λ STORE";
export const STORE_PUBLISHER = "GΛ₹H¥ TΞCH";
export const STORE_BYLINE = `₿¥ ${STORE_PUBLISHER}`;
export const ASSISTANT_NAME = "HANA Market";

/** Retired storefront names that must never reappear in shopper-facing copy. */
export const RETIRED_STORE_NAMES = [
  "GARHY Market",
  "GT Marketplace",
  "GARHY Store",
  "GARHYMarket",
] as const;

export function pageTitle(section?: string): string {
  return section ? `${section} — ${STORE_DISPLAY_NAME}` : STORE_DISPLAY_NAME;
}
