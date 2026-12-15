export type SitemapChangeFrequency =
  | "always"
  | "hourly"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly"
  | "never";

export type SitemapEntry = {
  loc: string;
  changefreq?: SitemapChangeFrequency;
  priority?: number;
};

export function buildSitemapXml(entries: readonly SitemapEntry[]): string;
