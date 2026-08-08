/**
 * ============================================================
 * GARHY«-//-»TECH Design System
 * Colors
 * ============================================================
 *
 * This file is the single source of truth for every color
 * used across the entire application.
 *
 * Never hardcode HEX values inside components.
 * Always import colors from this file.
 */

export const brand = {
  midnightBlue: "#07111F",
  royalPurple: "#5C39FF",
  premiumGold: "#D4AF37",
  pureWhite: "#FFFFFF",
} as const;

export const colors = {
  brand,
} as const;

export type BrandColors = typeof brand;
export type Colors = typeof colors;
