import { ArrowUpRight, Mail, MessageCircle, Phone, ShieldCheck } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

export type ContactDirectoryPayload = {
  phone: { href: string; title: { ar: string; en: string } };
  whatsapp: { href: string; title: { ar: string; en: string } };
  departments: Array<{
    key: string;
    href: string;
    title: { ar: string; en: string };
    systemOnly?: boolean;
  }>;
};

export function ContactCenter({ directory }: { directory: ContactDirectoryPayload }) {
  const { lang } = useLanguage();
  const ar = lang === "ar";

  const primaryActions = [
    { ...directory.phone, key: "phone", Icon: Phone },
    { ...directory.whatsapp, key: "whatsapp", Icon: MessageCircle },
  ];

  return (
    <section className="border-t border-hairline bg-surface" data-protected-contact-directory>
      <div className="mx-auto max-w-5xl px-4 py-12 pb-[calc(7rem_+_env(safe-area-inset-bottom))] sm:px-6 sm:py-16 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-brand">
            {ar ? "دليل التواصل" : "Contact directory"}
          </p>
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            {ar ? "اختر الجهة التي تريد التواصل معها" : "Choose where you want to go"}
          </h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            {ar
              ? "كل خيار ينقلك مباشرة إلى القناة المناسبة دون عرض بيانات الاتصال الحساسة داخل الصفحة."
              : "Each action opens the appropriate channel without exposing raw contact destinations on the page."}
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2">
          {primaryActions.map(({ key, href, title, Icon }) => (
            <a
              key={key}
              href={href}
              target={key === "whatsapp" ? "_blank" : undefined}
              rel={key === "whatsapp" ? "noopener noreferrer" : undefined}
              className="group flex min-h-14 items-center justify-between gap-4 rounded-2xl border border-brand/15 bg-card px-4 py-3 shadow-soft transition-[border-color,transform,box-shadow] hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              data-contact-action={key}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
                <strong className="truncate text-sm font-black">
                  {ar ? title.ar : title.en}
                </strong>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-brand" aria-hidden />
            </a>
          ))}
        </div>

        <div className="mt-3 grid gap-3 sm:grid-cols-2" role="list">
          {directory.departments.map((department) => (
            <a
              key={department.key}
              href={department.href}
              className="group flex min-h-14 items-center justify-between gap-4 rounded-2xl border border-hairline bg-card px-4 py-3 shadow-soft transition-[border-color,transform,box-shadow] hover:-translate-y-0.5 hover:border-brand/35 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              role="listitem"
              data-contact-action={department.key}
            >
              <span className="flex min-w-0 items-center gap-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
                  {department.systemOnly ? (
                    <ShieldCheck className="h-5 w-5" aria-hidden />
                  ) : (
                    <Mail className="h-5 w-5" aria-hidden />
                  )}
                </span>
                <strong className="truncate text-sm font-black">
                  {ar ? department.title.ar : department.title.en}
                </strong>
              </span>
              <span className="flex shrink-0 items-center gap-2">
                {department.systemOnly ? (
                  <span className="rounded-full border border-amber-500/20 bg-amber-500/5 px-2 py-1 text-[9px] font-black uppercase tracking-[0.08em] text-amber-700">
                    {ar ? "آلي" : "System"}
                  </span>
                ) : null}
                <ArrowUpRight className="h-4 w-4 text-brand" aria-hidden />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
