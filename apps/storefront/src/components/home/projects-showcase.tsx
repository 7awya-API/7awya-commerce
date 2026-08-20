import { Bot, Building2, Heart, Store, ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/hooks/use-language";
import {
  PLATFORM_PROJECTS,
  projectCopy,
  type PlatformProject,
  type PlatformProjectIcon,
} from "@/lib/platform-projects";

const PROJECT_ICONS: Record<PlatformProjectIcon, typeof Store> = {
  store: Store,
  heart: Heart,
  building: Building2,
  bot: Bot,
};

const CATEGORY_LABELS = {
  commerce: { ar: "تجارة إلكترونية", en: "Commerce" },
  invitation: { ar: "دعوات وتجارب", en: "Invitations & experiences" },
  "client-work": { ar: "أعمال العملاء", en: "Client work" },
  automation: { ar: "أتمتة", en: "Automation" },
} as const;

const STATUS_LABELS = {
  live: { ar: "نشط", en: "Live" },
  ready: { ar: "جاهز للدمج", en: "Ready to consolidate" },
  internal: { ar: "داخلي", en: "Internal" },
} as const;

export function ProjectsShowcase() {
  const { lang } = useLanguage();

  return (
    <section
      id="work"
      aria-labelledby="garhy-work-title"
      className="border-y border-hairline bg-surface/45"
    >
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-18 lg:px-8">
        <div className="max-w-3xl">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-gold">
            {lang === "ar" ? "GARHY TECH · أعمالنا" : "GARHY TECH · Our work"}
          </p>
          <h2 id="garhy-work-title" className="mt-3 text-2xl font-black tracking-tight sm:text-4xl">
            {lang === "ar" ? "مشاريع متعددة، منصة واحدة." : "Multiple projects. One platform."}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            {lang === "ar"
              ? "كل مشروع له مساحة واضحة داخل garhy.ai، مع مصدر واحد للحقيقة في GARHY monorepo وبدون خلط مشاريع الاختبار والبنية التحتية مع أعمال المستخدمين."
              : "Every project gets a clear surface under garhy.ai, backed by one GARHY monorepo source of truth without mixing QA infrastructure with customer-facing work."}
          </p>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {PLATFORM_PROJECTS.map((project) => (
            <ProjectCard key={project.slug} project={project} language={lang} />
          ))}
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, language }: { project: PlatformProject; language: "ar" | "en" }) {
  const Icon = PROJECT_ICONS[project.icon];
  const category = projectCopy(CATEGORY_LABELS[project.category], language);
  const status = projectCopy(STATUS_LABELS[project.status], language);
  const title = projectCopy(project.title, language);
  const description = projectCopy(project.description, language);
  const content = (
    <>
      <div className="flex items-start justify-between gap-4">
        <span className="grid h-11 w-11 place-items-center rounded-2xl border border-gold/20 bg-gold/10 text-gold">
          <Icon className="h-5 w-5" aria-hidden />
        </span>
        <span className="rounded-full border border-hairline bg-background px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          {status}
        </span>
      </div>

      <div className="mt-5">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-gold">
          {category}
        </p>
        <h3 className="mt-2 text-lg font-black tracking-tight">{title}</h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
      </div>

      <div
        className="mt-5 flex flex-wrap gap-1.5"
        aria-label={language === "ar" ? "التقنيات" : "Technologies"}
      >
        {project.technologies.slice(0, 4).map((technology) => (
          <span
            key={technology}
            className="rounded-full bg-background px-2.5 py-1 text-[10px] font-semibold text-muted-foreground ring-1 ring-inset ring-hairline"
          >
            {technology}
          </span>
        ))}
      </div>
    </>
  );

  if (!project.experiencePath || project.experiencePath.startsWith("/invite/")) {
    return (
      <article
        data-garhy-project={project.slug}
        className="rounded-3xl border border-hairline bg-background p-5 shadow-sm"
      >
        {content}
      </article>
    );
  }

  return (
    <a
      data-garhy-project={project.slug}
      href={project.experiencePath}
      className="group rounded-3xl border border-hairline bg-background p-5 shadow-sm transition-transform hover:-translate-y-0.5 hover:border-gold/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/40"
    >
      {content}
      <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-extrabold text-gold">
        {language === "ar" ? "فتح المشروع" : "Open project"}
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
      </span>
    </a>
  );
}
