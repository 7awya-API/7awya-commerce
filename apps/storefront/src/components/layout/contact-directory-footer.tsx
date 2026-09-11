import { ArrowUpRight, Mail, MessageCircle, Phone } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import {
  CONTACT_DEPARTMENTS,
  PRIMARY_PHONE_DISPLAY,
  PRIMARY_PHONE_E164,
  PRIMARY_WHATSAPP,
} from "@/lib/contact-directory";

export function ContactDirectoryFooter() {
  const { locale } = useLanguage();
  const arabic = locale.startsWith("ar");

  return (
    <section
      className="border-t border-white/10 bg-[#050b14] text-white bg-[radial-gradient(circle_at_top,rgba(37,99,235,.12),transparent_42%)]"
      style={{ backgroundColor: "#050b14" }}
      aria-labelledby="gt-global-contact-directory"
      data-contact-directory
      data-global-contact-directory
    >
      <div className="mx-auto max-w-7xl px-4 pt-9 pb-[calc(7rem_+_env(safe-area-inset-bottom))] sm:px-6 md:py-10 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-blue-300">
              GARHY TECH · Contact Directory
            </p>
            <h2
              id="gt-global-contact-directory"
              className="mt-2 font-display text-xl font-black tracking-[-0.02em] text-white sm:text-2xl"
            >
              {arabic ? "تواصل مباشرة مع القسم المختص" : "Reach the right team directly"}
            </h2>
          </div>
          <p className="max-w-xl text-xs leading-6 text-white/75">
            {arabic
              ? "قنوات GARHY TECH الرسمية للدعم والأعمال والمالية والخصوصية والأمن وباقي الفرق المختصة."
              : "Official GARHY TECH routes for support, business, finance, privacy, security and specialist teams."}
          </p>
        </div>

        <div className="mt-6 grid gap-2.5 sm:grid-cols-2">
          <a
            href={`tel:${PRIMARY_PHONE_E164}`}
            data-primary-phone-link
            className="group flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-blue-300/20 bg-blue-500/10 px-4 py-3.5 transition-[border-color,background-color,transform] hover:-translate-y-0.5 hover:border-blue-300/45 hover:bg-blue-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/50"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-blue-400/15 text-blue-200">
                <Phone className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <strong className="block text-sm font-black text-white">
                  {arabic ? "الهاتف الرسمي" : "Official phone"}
                </strong>
                <span className="mt-1 block text-xs font-semibold text-white/65" dir="ltr">
                  {PRIMARY_PHONE_DISPLAY}
                </span>
              </span>
            </span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-blue-200 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>

          <a
            href={`https://wa.me/${PRIMARY_WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            data-primary-whatsapp-link
            className="group flex min-h-20 items-center justify-between gap-4 rounded-2xl border border-emerald-300/20 bg-emerald-500/10 px-4 py-3.5 transition-[border-color,background-color,transform] hover:-translate-y-0.5 hover:border-emerald-300/45 hover:bg-emerald-500/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300/50"
          >
            <span className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-400/15 text-emerald-200">
                <MessageCircle className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0">
                <strong className="block text-sm font-black text-white">WhatsApp</strong>
                <span className="mt-1 block text-xs font-semibold text-white/65" dir="ltr">
                  {PRIMARY_PHONE_DISPLAY}
                </span>
              </span>
            </span>
            <ArrowUpRight
              className="h-4 w-4 shrink-0 text-emerald-200 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>
        </div>

        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" role="list">
          {CONTACT_DEPARTMENTS.map((department) => (
            <a
              key={department.email}
              href={`mailto:${department.email}`}
              className="group flex min-h-[112px] flex-col justify-between rounded-2xl border border-white/10 bg-white/[0.035] p-3.5 transition-[border-color,background-color,transform] hover:-translate-y-0.5 hover:border-blue-300/30 hover:bg-white/[0.065] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300/45"
              role="listitem"
              data-contact-email={department.key}
            >
              <span>
                <span className="flex items-start justify-between gap-3">
                  <strong className="text-[12px] font-extrabold text-white">
                    {arabic ? department.title.ar : department.title.en}
                  </strong>
                  {department.systemOnly ? (
                    <span className="shrink-0 rounded-full border border-amber-200/20 bg-amber-200/10 px-2 py-0.5 text-[8px] font-black uppercase tracking-[0.12em] text-amber-100">
                      {arabic ? "آلي" : "System"}
                    </span>
                  ) : (
                    <Mail className="h-3.5 w-3.5 shrink-0 text-blue-300" aria-hidden />
                  )}
                </span>
                <span className="mt-1.5 block text-[10px] leading-[1.55] text-white/72">
                  {arabic ? department.description.ar : department.description.en}
                </span>
              </span>
              <span className="mt-3 flex items-center justify-between gap-2">
                <span className="min-w-0 truncate text-[10px] font-bold text-blue-200" dir="ltr">
                  {department.email}
                </span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 shrink-0 text-white/40 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </a>
          ))}
        </div>

        <p className="mt-5 text-center text-[9px] leading-5 text-white/70">
          {arabic
            ? "noreply@garhy.ai و notifications@garhy.ai مخصّصان أساسًا للإرسال الآلي؛ للدعم البشري استخدم support@garhy.ai."
            : "noreply@garhy.ai and notifications@garhy.ai are primarily automated senders; use support@garhy.ai for human support."}
        </p>
      </div>
    </section>
  );
}
