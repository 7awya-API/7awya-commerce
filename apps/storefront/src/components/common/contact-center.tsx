import { Mail, Headphones, Shield, LineChart, ShieldCheck, Settings } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";

const CONTACTS = [
  {
    email: "hello@garhy.ai",
    title: { ar: "الاستفسارات العامة", en: "General inquiries" },
    desc: {
      ar: "لجميع الأسئلة المتعلقة بالمنتجات والخدمات",
      en: "For general questions and information requests",
    },
    icon: Mail,
  },
  {
    email: "partnerships@garhy.ai",
    title: { ar: "الأسواق", en: "Markets" },
    desc: {
      ar: "لشراكات الأعمال والفرص التجارية في الأسواق الدولية",
      en: "For business partnerships and market opportunities",
    },
    icon: LineChart,
  },
  {
    email: "support@garhy.ai",
    title: { ar: "الدعم التقني", en: "Technical support" },
    desc: {
      ar: "مساعدة تقنية متاحة على مدار الساعة لضمان تجربة سلسة",
      en: "Round-the-clock technical assistance for customers",
    },
    icon: Headphones,
  },
  {
    email: "founder@garhy.ai",
    title: { ar: "الإدارة", en: "Management" },
    desc: {
      ar: "اتصال مباشر مع فريق الإدارة التنفيذيّة للاستفسارات الحساسة",
      en: "A direct line to executive management",
    },
    icon: Settings,
  },
  {
    email: "security@garhy.ai",
    title: { ar: "الأمان والامتثال", en: "Security & compliance" },
    desc: {
      ar: "لإبلاغنا عن أي مخاوف تتعلق بالأمان والخصوصية",
      en: "To report security and privacy issues",
    },
    icon: ShieldCheck,
  },
];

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
              ? "فريقنا مستعد لمساعدتك في أي وقت. اختر القناة الأنسب لاحتياجك، وسنردّ لك بسرعة واحترافية."
              : "Dedicated teams ready around the clock. Pick the channel that best fits your inquiry."}
          </p>
        </div>

        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CONTACTS.map(({ email, title, desc, icon: Icon }) => (
            <a
              key={email}
              href={`mailto:${email}`}
              className="group relative overflow-hidden rounded-2xl border border-hairline bg-card p-6 shadow-soft transition-all hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-elevated focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-display text-lg font-bold">{ar ? title.ar : title.en}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{ar ? desc.ar : desc.en}</p>
              <p
                className="mt-4 text-sm font-semibold text-brand transition-colors group-hover:text-cyan-accent"
                dir="ltr"
              >
                {email}
              </p>
            </a>
          ))}
          <div className="relative overflow-hidden rounded-2xl border border-brand/20 bg-gradient-to-br from-brand-soft to-transparent p-6">
            <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand text-brand-foreground">
              <Shield className="h-5 w-5" />
            </div>
            <h3 className="font-display text-lg font-bold">
              {ar ? "دعم مؤسسي مخصص" : "Dedicated enterprise support"}
            </h3>
            <p className="mt-1.5 text-sm text-muted-foreground">
              {ar
                ? "فريق متخصص لحسابات الشركات والاحتياجات المؤسسية الكبيرة مع مستوى خدمة مميز."
                : "A specialized team for corporate accounts and large enterprise needs."}
            </p>
            <a
              href="mailto:business@garhy.ai"
              className="mt-4 inline-block rounded-md text-sm font-semibold text-brand transition-colors hover:text-cyan-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
              dir="ltr"
            >
              business@garhy.ai
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
