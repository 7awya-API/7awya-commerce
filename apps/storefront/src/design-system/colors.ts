/**
 * HΛW¥A STORE — Italian Classic design tokens.
 * Keep product photography untouched; these colors belong to the interface.
 */
export const brand = {
  italianGreen: "#2b784d",
  classicWhite: "#f4f8f4",
  italianRed: "#b84742",
  forestInk: "#0d1911",
} as const;

export const colors = { brand } as const;
export type BrandColors = typeof brand;
export type Colors = typeof colors;
