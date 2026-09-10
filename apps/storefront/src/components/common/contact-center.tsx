import { ArrowUpRight, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import {
  CONTACT_DEPARTMENTS,
  PRIMARY_PHONE_DISPLAY,
  PRIMARY_PHONE_E164,
  PRIMARY_WHATSAPP,
} from "@/lib/contact-directory";

export function ContactCenter() {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  return (
    <section className="border-t border-hairline bg-surface">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-brand">
            {ar ? "مركز التواصل" : "Contact center"}
          </p>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            {ar ? "تواصل مع الفريق المناسب" : "Reach the right team"}
          </h2>
          <p className="mt-4 text-base text-muted-foreground">
            {ar
              ? "قنوات GARHY TECH الرسمية منظمة حسب الاختصاص لتصل رسالتك مباشرة إلى الفريق المناسب."
              : "Official GARHY TECH channels are organized by responsibility so your message reaches the right team."}
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          <a
            href={`tel:${PRIMARY_PHONE_E164}`}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-brand/20 bg-brand-soft/70 p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            data-contact-phone
          >
            <span className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand text-brand-foreground">
                <Phone className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <strong className="block font-display text-base font-bold">
                  {ar ? "الهاتف الرسمي" : "Official phone"}
                </strong>
                <span className="mt-1 block text-sm font-semibold text-brand" dir="ltr">
                  {PRIMARY_PHONE_DISPLAY}
                </span>
              </span>
            </span>
            <ArrowUpRight
              className="h-4 w-4 text-brand transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>

          <a
            href={`https://wa.me/${PRIMARY_WHATSAPP}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-emerald-500/40 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/30"
            data-contact-whatsapp
          >
            <span className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#25d366] text-white">
                <MessageCircle className="h-5 w-5" aria-hidden />
              </span>
              <span>
                <strong className="block font-display text-base font-bold">WhatsApp</strong>
                <span className="mt-1 block text-sm font-semibold text-emerald-700" dir="ltr">
                  {PRIMARY_PHONE_DISPLAY}
                </span>
              </span>
            </span>
            <ArrowUpRight
              className="h-4 w-4 text-emerald-700 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              aria-hidden
            />
          </a>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" role="list">
          {CONTACT_DEPARTMENTS.map((department) => (
            <a
              key={department.email}
              href={`mailto:${department.email}`}
              className="group relative overflow-hidden rounded-2xl border border-hairline bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              role="listitem"
              data-contact-department={department.key}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                  {department.systemOnly ? (
                    <ShieldCheck className="h-5 w-5" aria-hidden />
                  ) : (
                    <Mail className="h-5 w-5" aria-hidden />
                  )}
                </div>
                {department.systemOnly ? (
                  <span className="rounded-full border border-amber-500/20 bg-amber-500/5 px-2 py-1 text-[9px] font-black uppercase tracking-[0.12em] text-amber-700">
                    {ar ? "إرسال آلي" : "System sender"}
                  </span>
                ) : null}
              </div>

              <h3 className="mt-4 font-display text-base font-bold">
                {ar ? department.title.ar : department.title.en}
              </h3>
              <p className="mt-1.5 min-h-10 text-sm leading-6 text-muted-foreground">
                {ar ? department.description.ar : department.description.en}
              </p>
              <p
                className="mt-4 flex items-center justify-between gap-2 text-sm font-semibold text-brand"
                dir="ltr"
              >
                <span className="min-w-0 truncate">{department.email}</span>
                <ArrowUpRight
                  className="h-4 w-4 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
