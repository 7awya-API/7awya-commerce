import { createFileRoute, Link, notFound } from "@tanstack/react-router";

import { pageTitle } from "@/lib/brand";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import {
  getPolicy,
  isPolicySlug,
  POLICY_LAST_UPDATED,
  policyLinks,
  type PolicySlug,
} from "@/lib/content/store-policies";

export const Route = createFileRoute("/policies/$page")({
  loader: ({ params }) => {
    if (!isPolicySlug(params.page)) throw notFound();
    return { slug: params.page as PolicySlug };
  },
  head: ({ loaderData }) => {
    const page = loaderData ? getPolicy(loaderData.slug, "ar") : null;
    const en = loaderData ? getPolicy(loaderData.slug, "en") : null;
    return {
      meta: [
        { title: page ? pageTitle(page.title) : pageTitle() },
        { name: "description", content: page && en ? `${page.summary} ${en.summary}` : "" },
      ],
    };
  },
  component: PolicyPageView,
});

function PolicyPageView() {
  const { slug } = Route.useLoaderData();
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const page = getPolicy(slug, ar ? "ar" : "en");
  const links = policyLinks(ar ? "ar" : "en");
  const updated = new Intl.DateTimeFormat(ar ? "ar" : "en-US", { dateStyle: "long" }).format(
    new Date(`${POLICY_LAST_UPDATED}T00:00:00Z`),
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1" dir={ar ? "rtl" : "ltr"}>
        <div className="border-b border-hairline bg-gradient-to-b from-brand-soft/50 to-background">
          <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8">
            <p className="mb-3 text-xs font-semibold tracking-[0.2em] text-brand">
              {ar ? "سياسات المتجر" : "Store policies"}
            </p>
            <h1 className="font-display text-3xl font-extrabold sm:text-4xl">{page.title}</h1>
            <p className="mt-4 text-base text-muted-foreground">{page.summary}</p>
            <p className="mt-3 text-xs text-muted-foreground" suppressHydrationWarning>
              {ar ? "آخر تحديث:" : "Last updated:"} {updated}
            </p>
          </div>
        </div>

        <div className="mx-auto grid max-w-5xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[220px_1fr] lg:px-8">
          <nav
            aria-label={ar ? "سياسات المتجر" : "Store policies"}
            className="lg:sticky lg:top-28 lg:self-start"
          >
            <ul className="flex flex-wrap gap-2 lg:flex-col">
              {links.map((link) => (
                <li key={link.slug}>
                  <Link
                    to="/policies/$page"
                    params={{ page: link.slug }}
                    aria-current={link.slug === slug ? "page" : undefined}
                    className={
                      link.slug === slug
                        ? "block rounded-xl bg-brand px-3 py-2 text-sm font-bold text-white"
                        : "block rounded-xl px-3 py-2 text-sm text-muted-foreground hover:bg-brand-soft hover:text-foreground"
                    }
                  >
                    {link.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <article className="space-y-8">
            {page.sections.map((section) => (
              <section key={section.heading}>
                <h2 className="mb-3 text-lg font-extrabold">{section.heading}</h2>
                <div className="space-y-3 text-[15px] leading-8 text-foreground/85">
                  {section.body.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))}
            <p className="rounded-2xl border border-hairline bg-brand-soft/40 p-4 text-sm">
              {ar ? "لديك سؤال آخر؟ " : "Still have a question? "}
              <Link
                to="/contact"
                className="font-bold text-brand underline-offset-4 hover:underline"
              >
                {ar ? "تواصل معنا" : "Contact us"}
              </Link>
            </p>
          </article>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
