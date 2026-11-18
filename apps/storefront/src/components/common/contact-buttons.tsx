import { ArrowUpRight, Building2, ShieldCheck, Sparkles } from "lucide-react";
import type { ComponentType, SVGProps } from "react";

import { useLanguage } from "@/hooks/use-language";
import {
  CONTACT_DEPARTMENTS,
  contactHref,
  type ContactDepartmentKey,
} from "@/lib/contact-directory";

const ICONS: Record<ContactDepartmentKey, ComponentType<SVGProps<SVGSVGElement>>> = {
  "garhy-tech": Building2,
  "garhy-ai": Sparkles,
  security: ShieldCheck,
};

/**
 * Department-only contact buttons. Each button shows the department name and
 * opens the visitor's mail client; the address itself is never rendered.
 */
export function ContactButtons({
  tone = "light",
  className = "",
}: {
  tone?: "light" | "dark";
  className?: string;
}) {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const dark = tone === "dark";

  return (
    <ul className={`grid gap-3 sm:grid-cols-3 ${className}`} data-contact-buttons>
      {CONTACT_DEPARTMENTS.map((department) => {
        const Icon = ICONS[department.key];
        const label = arabic ? department.title.ar : department.title.en;
        return (
          <li key={department.key}>
            <a
              href={contactHref(department)}
              aria-label={arabic ? `مراسلة ${label}` : `Email ${label}`}
              data-contact-department={department.key}
              className={
                dark
                  ? "group flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-white/12 bg-white/[0.06] px-4 text-sm font-black text-white transition-[transform,border-color,background-color] hover:-translate-y-0.5 hover:border-blue-300/40 hover:bg-white/[0.1] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/50 active:scale-[.985]"
                  : "group flex min-h-14 items-center justify-between gap-3 rounded-2xl border border-hairline bg-card px-4 text-sm font-black text-foreground shadow-soft transition-[transform,border-color,box-shadow] hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 active:scale-[.985]"
              }
            >
              <span className="flex min-w-0 items-center gap-3">
                <span
                  aria-hidden
                  className={
                    dark
                      ? "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-400/15 text-blue-200"
                      : "grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand"
                  }
                >
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <span className="truncate">{label}</span>
              </span>
              <ArrowUpRight
                aria-hidden
                className={`h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 ${dark ? "text-blue-200" : "text-brand"}`}
              />
            </a>
          </li>
        );
      })}
    </ul>
  );
}
