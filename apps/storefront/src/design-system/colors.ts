/**
 * ============================================================
 * GT Marketplace Design System
 * Owner-approved controller-inspired brand palette.
 * ============================================================
 *
 * This file is the single source of truth for brand colors used
 * by the TanStack storefront. Do not hard-code brand HEX values
 * inside components.
 */

export const brand = {
  lightOlive: "#B9C39A",
  sageOlive: "#8FA174",
  forestGreen: "#2E4A34",
  metallicGold: "#D4AF37",
  crimsonRed: "#C8101A",
  cleanWhite: "#FFFFFF",

  // Compatibility aliases retained while older components migrate
  // to the semantic GT Marketplace palette above.
  midnightBlue: "#2E4A34",
  royalPurple: "#8FA174",
  premiumGold: "#D4AF37",
  pureWhite: "#FFFFFF",
} as const;

export const colors = {
  brand,
} as const;

export type BrandColors = typeof brand;
export type Colors = typeof colors;
