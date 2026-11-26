/** Canonical storefront identity and retired-name registry. */
export const STORE_NAME = "HΛWYΛ";
export const STORE_DISPLAY_NAME = "HΛWYΛ $TO₹€";
export const STORE_PUBLISHER = "GΛ₹H¥ TΞCH";
export const STORE_BYLINE = `₿¥ ${STORE_PUBLISHER}`;
export const ASSISTANT_NAME = "HANA Market";
export const AI_PLATFORM_NAME = "GΛRHY Λi";
export const AI_TEAM_NAME = "HΛNΛ Λi";
export const RETIRED_STORE_NAMES = ["SUPER Store", "SUPERSTORE", "GARHY Market", "GARHY MARKET", "GARHYMarket", "GT Marketplace", "GARHY Store"] as const;
export function pageTitle(section?: string): string { return section ? `${section} — ${STORE_DISPLAY_NAME}` : STORE_DISPLAY_NAME; }
