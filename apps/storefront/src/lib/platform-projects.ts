export type PlatformProjectCategory = "commerce" | "invitation" | "automation";
export type PlatformProjectIcon = "store" | "heart" | "bot";
export type PlatformProjectStatus = "live" | "ready" | "internal";

export interface LocalizedProjectCopy {
  ar: string;
  en: string;
}

export interface PlatformProject {
  slug: string;
  category: PlatformProjectCategory;
  icon: PlatformProjectIcon;
  status: PlatformProjectStatus;
  title: LocalizedProjectCopy;
  description: LocalizedProjectCopy;
  canonicalPath: string;
  experiencePath?: string;
  technologies: string[];
}

/**
 * Canonical public project registry for garhy.ai.
 *
 * Rules:
 * - Only GARHY TECH / GT-owned projects and GARHY INVITE experiences belong here.
 * - Same-origin canonical paths only. Do not expose temporary Vercel aliases here.
 * - Infrastructure/QA projects are not portfolio projects and must not be added.
 * - No fake customer, usage, revenue, rating, or delivery claims.
 * - `experiencePath` may point to a specialized app surface mounted under garhy.ai.
 */
export const PLATFORM_PROJECTS: readonly PlatformProject[] = [
  {
    slug: "gt-marketplace",
    category: "commerce",
    icon: "store",
    status: "live",
    title: { ar: "GT Marketplace", en: "GT Marketplace" },
    description: {
      ar: "منصة التجارة الإلكترونية التابعة لـ GARHY TECH والمبنية حول WordPress وWooCommerce وواجهة Storefront حديثة.",
      en: "GARHY TECH's commerce platform built around WordPress, WooCommerce, and a modern storefront.",
    },
    canonicalPath: "/work/gt-marketplace",
    experiencePath: "/catalog",
    technologies: ["WordPress", "WooCommerce", "TanStack Start", "Vercel"],
  },
  {
    slug: "mostafa-amira-2026",
    category: "invitation",
    icon: "heart",
    status: "ready",
    title: { ar: "مصطفى وأميرة 2026", en: "Mostafa & Amira 2026" },
    description: {
      ar: "تجربة GARHY INVITE ثنائية اللغة مع دعوات مخصصة وRSVP وبنية Guest Pass قابلة لإعادة الاستخدام.",
      en: "A bilingual GARHY INVITE experience with personalized invitations, RSVP, and reusable Guest Pass architecture.",
    },
    canonicalPath: "/work/mostafa-amira-2026",
    experiencePath: "/invite/mostafa-amira-2026",
    technologies: ["GARHY INVITE", "Supabase", "Vercel", "Playwright"],
  },
  {
    slug: "garhy-telegram-automation",
    category: "automation",
    icon: "bot",
    status: "internal",
    title: { ar: "GARHY Telegram Automation", en: "GARHY Telegram Automation" },
    description: {
      ar: "نظام أتمتة داخلي مبني على n8n لتسجيل الأقسام والمراجعة والجدولة والنشر، مع exports منزوعة الأسرار.",
      en: "An internal n8n automation system for topic registration, review, scheduling, and publishing using sanitized exports.",
    },
    canonicalPath: "/work/garhy-telegram-automation",
    technologies: ["n8n", "Telegram", "Automation"],
  },
] as const;

export function getPlatformProject(slug: string): PlatformProject | undefined {
  return PLATFORM_PROJECTS.find((project) => project.slug === slug);
}

export function projectCopy(copy: LocalizedProjectCopy, language: "ar" | "en"): string {
  return copy[language];
}
