import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, CalendarDays, Globe2, RefreshCcw } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";

const canonicalUrl = "https://www.garhy.ai/rebranding/ma-store-to-garhy-tech";

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://www.garhy.ai/#organization",
      name: "GARHY TECH",
      alternateName: "M&A Store",
      url: "https://www.garhy.ai",
    },
    {
      "@type": "WebPage",
      "@id": `${canonicalUrl}#webpage`,
      url: canonicalUrl,
      name: "M&A Store to GARHY TECH | Official Rebranding Announcement",
      description:
        "Official announcement confirming the brand transition and rebranding of M&A Store to GARHY TECH. Official website: garhy.ai.",
      datePublished: "2026-08-09",
      dateModified: "2026-08-09",
      about: { "@id": "https://www.garhy.ai/#organization" },
      isPartOf: { "@id": "https://www.garhy.ai/#organization" },
      inLanguage: ["en", "ar"],
    },
  ],
};

export const Route = createFileRoute("/rebranding/ma-store-to-garhy-tech")({
  head: () => ({
    meta: [
      { title: "M&A Store to GARHY TECH | Official Rebranding Announcement" },
      {
        name: "description",
        content:
          "Official announcement confirming the brand transition and rebranding of M&A Store to GARHY TECH. Official website: garhy.ai.",
      },
      { name: "robots", content: "index, follow" },
      {
        property: "og:title",
        content: "M&A Store → GARHY TECH | Official Rebranding",
      },
      {
        property: "og:description",
        content: "Official brand transition announcement from M&A Store to GARHY TECH.",
      },
      { property: "og:url", content: canonicalUrl },
      { property: "og:type", content: "article" },
      { property: "og:site_name", content: "GARHY TECH" },
      { name: "twitter:card", content: "summary" },
      {
        name: "twitter:title",
        content: "M&A Store → GARHY TECH | Official Rebranding",
      },
      {
        name: "twitter:description",
        content: "Official brand transition announcement from M&A Store to GARHY TECH.",
      },
    ],
    links: [
      { rel: "canonical", href: canonicalUrl },
      { rel: "alternate", href: canonicalUrl, hrefLang: "x-default" },
      { rel: "alternate", href: canonicalUrl, hrefLang: "en" },
      { rel: "alternate", href: canonicalUrl, hrefLang: "ar" },
    ],
  }),
  component: RebrandingAnnouncementPage,
});

function RebrandingAnnouncementPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />

        <section className="border-b border-hairline bg-gradient-to-b from-brand-soft/50 via-background to-background">
          <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="max-w-3xl" lang="en" dir="ltr">
              <p className="text-xs font-extrabold uppercase tracking-[0.24em] text-amber-600 dark:text-amber-300">
                OFFICIAL BRAND ANNOUNCEMENT
              </p>
              <h1 className="mt-5 font-display text-4xl font-black tracking-[-0.04em] text-foreground sm:text-5xl lg:text-6xl">
                M&amp;A Store is becoming GARHY TECH
              </h1>
              <p className="mt-5 text-lg font-semibold text-muted-foreground sm:text-xl">
                Official Brand Rebranding Notice
              </p>
            </div>

            <div className="mt-10 rounded-3xl border border-amber-500/25 bg-neutral-950 px-6 py-8 text-center shadow-sm sm:px-10">
              <div className="flex items-center justify-center gap-3 text-xl font-black tracking-tight text-white sm:text-3xl">
                <span>M&amp;A Store</span>
                <ArrowRight className="h-6 w-6 shrink-0 text-amber-300" aria-hidden />
                <span className="text-amber-300">GARHY TECH</span>
              </div>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/70 sm:text-base">
                This page serves as the official public record of the brand transition from M&amp;A
                Store to GARHY TECH.
              </p>
            </div>
          </div>
        </section>

        <section className="mx-auto grid max-w-5xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.25fr_.75fr] lg:px-8 lg:py-16">
          <article
            className="rounded-3xl border border-hairline bg-card p-6 shadow-sm sm:p-8"
            lang="en"
            dir="ltr"
            aria-labelledby="english-announcement"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-300">
                <RefreshCcw className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Corporate notice
                </p>
                <h2 id="english-announcement" className="mt-1 font-display text-2xl font-black">
                  Official brand transition
                </h2>
              </div>
            </div>

            <div className="mt-7 space-y-5 text-[15px] leading-8 text-muted-foreground sm:text-base">
              <p>
                Effective August 2026, M&amp;A Store is transitioning to the GARHY TECH brand as
                part of an official rebranding and brand identity consolidation.
              </p>
              <p>
                The previous name “M&amp;A Store” and the new name “GARHY TECH” refer to the same
                digital business presence during this transition.
              </p>
              <p>
                This change reflects the adoption of the GARHY TECH identity across our official
                digital channels and website.
              </p>
              <p>
                Our official web presence is:{" "}
                <a
                  href="https://www.garhy.ai"
                  className="font-bold text-foreground underline decoration-amber-500/60 underline-offset-4"
                >
                  https://www.garhy.ai
                </a>
              </p>
            </div>

            <dl className="mt-8 divide-y divide-hairline rounded-2xl border border-hairline bg-background px-5">
              <DataRow label="Previous Name" value="M&A Store" />
              <DataRow label="New Brand Name" value="GARHY TECH" />
              <DataRow label="Change Type" value="Brand Rebranding / Brand Name Transition" />
              <DataRow label="Official Domain" value="garhy.ai" />
              <DataRow label="Announcement Date" value="9 August 2026" />
            </dl>

            <div className="mt-7 rounded-2xl border border-hairline bg-muted/40 p-5 text-sm leading-7 text-muted-foreground">
              This announcement documents a public-facing brand identity transition. It does not
              state or imply a change to a registered legal-entity name.
            </div>
          </article>

          <aside
            className="self-start rounded-3xl border border-amber-500/25 bg-neutral-950 p-6 text-white shadow-sm sm:p-8"
            aria-labelledby="verification-card-title"
          >
            <div className="flex items-center gap-3">
              <BadgeCheck className="h-6 w-6 text-amber-300" aria-hidden />
              <h2 id="verification-card-title" className="font-display text-xl font-black">
                Verification record
              </h2>
            </div>

            <dl className="mt-7 space-y-5 text-sm">
              <VerificationRow label="Previous Brand" value="M&A Store" />
              <VerificationRow label="New Brand" value="GARHY TECH" />
              <VerificationRow
                label="Official Website"
                value="garhy.ai"
                icon={<Globe2 className="h-4 w-4" aria-hidden />}
              />
              <VerificationRow
                label="Status"
                value="Official Rebranding"
                icon={<BadgeCheck className="h-4 w-4" aria-hidden />}
              />
              <VerificationRow
                label="Effective"
                value="August 2026"
                icon={<CalendarDays className="h-4 w-4" aria-hidden />}
              />
            </dl>
          </aside>
        </section>

        <section className="border-y border-hairline bg-muted/25">
          <article
            className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16"
            lang="ar"
            dir="rtl"
            aria-labelledby="arabic-announcement"
          >
            <div className="max-w-4xl rounded-3xl border border-hairline bg-card p-6 shadow-sm sm:p-8">
              <p className="text-xs font-extrabold tracking-[0.08em] text-amber-700 dark:text-amber-300">
                GARHY TECH
              </p>
              <h2
                id="arabic-announcement"
                className="mt-3 font-display text-3xl font-black leading-tight sm:text-4xl"
              >
                إعلان رسمي عن إعادة تسمية العلامة التجارية
              </h2>

              <div className="mt-7 space-y-5 text-[15px] leading-8 text-muted-foreground sm:text-base">
                <p>
                  اعتبارًا من أغسطس 2026، يتم الانتقال من اسم M&amp;A Store إلى العلامة التجارية
                  GARHY TECH ضمن عملية رسمية لإعادة تسمية وتوحيد الهوية التجارية.
                </p>
                <p>يمثل الاسمان M&amp;A Store وGARHY TECH نفس الحضور الرقمي خلال مرحلة الانتقال.</p>
              </div>

              <dl className="mt-8 divide-y divide-hairline rounded-2xl border border-hairline bg-background px-5">
                <DataRow label="الاسم السابق" value="M&A Store" rtl />
                <DataRow label="الاسم الجديد" value="GARHY TECH" rtl />
                <DataRow
                  label="نوع التغيير"
                  value="إعادة تسمية العلامة التجارية / Brand Rebranding"
                  rtl
                />
                <DataRow label="الموقع الرسمي" value="https://www.garhy.ai" rtl />
                <DataRow label="تاريخ الإعلان" value="9 أغسطس 2026" rtl />
              </dl>
            </div>
          </article>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

function DataRow({ label, value, rtl = false }: { label: string; value: string; rtl?: boolean }) {
  return (
    <div
      className="grid gap-1 py-4 sm:grid-cols-[minmax(0,160px)_1fr] sm:gap-5"
      dir={rtl ? "rtl" : "ltr"}
    >
      <dt className="text-xs font-bold uppercase tracking-[0.12em] text-muted-foreground">
        {label}
      </dt>
      <dd className="font-bold text-foreground">{value}</dd>
    </div>
  );
}

function VerificationRow({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="border-b border-white/10 pb-5 last:border-0 last:pb-0">
      <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">{label}</dt>
      <dd className="mt-2 flex items-center gap-2 font-bold text-white">
        {icon ? <span className="text-amber-300">{icon}</span> : null}
        <span>{value}</span>
      </dd>
    </div>
  );
}
