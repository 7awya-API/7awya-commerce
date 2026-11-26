/** Canonical storefront identity and retired-name registry. */
export const STORE_NAME = "HΛW¥Λ";
export const STORE_PUBLISHER = "GΛRH¥ TΞCH";
export const STORE_DISPLAY_NAME = `${STORE_NAME} × ${STORE_PUBLISHER}`;
export const STORE_BYLINE = STORE_DISPLAY_NAME;

export const ASSISTANT_NAME = "HANA Market";
export const AI_PLATFORM_NAME = "GΛRHY Λi";
export const AI_TEAM_NAME = "HΛNΛ Λi";

export const RETIRED_STORE_NAMES = [
  "SUPER Store",
  "SUPERSTORE",
  "GARHY Market",
  "GARHY MARKET",
  "GARHYMarket",
  "GT Marketplace",
  "GARHY Store",
  "HΛWYΛ $TO₹€",
  "HΛWYΛ",
] as const;

export function pageTitle(section?: string): string {
  return section ? `${section} — ${STORE_DISPLAY_NAME}` : STORE_DISPLAY_NAME;
}
