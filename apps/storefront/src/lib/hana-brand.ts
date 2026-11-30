import { AI_TEAM_NAME } from "@/lib/brand";

/**
 * HANA Market is the storefront assistant. HΛNΛ Λi is the AI team identity.
 * Keep the store assistant name distinct from the team brand.
 */
export const HANA_MARKET = {
  name: "HANA Market",
  tagline: {
    ar: "مساعدتك الذكية في حاوية ستور",
    en: "Your smart assistant in Hawiya Store",
  },
} as const;

export const HANA_PRO = {
  name: AI_TEAM_NAME,
  url: "https://garhy.ai",
} as const;
