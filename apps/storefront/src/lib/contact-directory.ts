import { AI_PLATFORM_NAME } from "@/lib/brand";

/**
 * Public contact routes for HΛW¥Λ × GΛRH¥ TΞCH.
 *
 * Policy: only these three channels are public. The UI renders each one as a
 * button labelled with the department name only — addresses are never printed
 * on screen, and no phone or messaging numbers are published anywhere.
 */
export type ContactDepartmentKey = "garhy-tech" | "garhy-ai" | "security";

export type ContactDepartment = {
  key: ContactDepartmentKey;
  email: string;
  title: { ar: string; en: string };
};

export const CONTACT_DEPARTMENTS: readonly ContactDepartment[] = [
  {
    key: "garhy-tech",
    email: "founder@garhy.tech",
    title: { ar: "GARHY TECH", en: "GARHY TECH" },
  },
  {
    key: "garhy-ai",
    email: "founder@garhy.ai",
    title: { ar: AI_PLATFORM_NAME, en: AI_PLATFORM_NAME },
  },
  {
    key: "security",
    email: "security@garhy.tech",
    title: { ar: "الأمن السيبراني", en: "Security" },
  },
] as const;

export function contactHref(department: ContactDepartment): string {
  return `mailto:${department.email}`;
}
