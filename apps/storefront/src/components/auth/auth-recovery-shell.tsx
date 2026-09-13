import type { ReactNode } from "react";

import { Logo } from "@/components/common/logo";
import { LanguageToggle } from "@/components/common/language-toggle";
import { ThemeToggle } from "@/components/common/theme-toggle";

export function AuthRecoveryShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(23,105,224,0.10),_transparent_34%),linear-gradient(180deg,#f8fbff_0%,#ffffff_46%,#f7f9fc_100%)] px-4 py-6 dark:bg-[radial-gradient(circle_at_top,_rgba(23,105,224,0.14),_transparent_34%),linear-gradient(180deg,#0b1020_0%,#080b12_55%,#06080d_100%)] sm:px-6 lg:px-8">
      <img
        src="/assets/garhy-primary-brand.webp"
        alt=""
        aria-hidden="true"
        width={256}
        height={256}
        decoding="async"
        className="pointer-events-none absolute -end-14 top-16 h-64 w-64 select-none object-contain opacity-[0.035] sm:end-4 sm:h-80 sm:w-80 dark:opacity-[0.055]"
      />
      <img
        src="/assets/garhy-primary-brand.webp"
        alt=""
        aria-hidden="true"
        width={256}
        height={256}
        decoding="async"
        className="pointer-events-none absolute -bottom-24 -start-24 h-72 w-72 select-none object-contain opacity-[0.025] sm:h-96 sm:w-96 dark:opacity-[0.04]"
      />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-6xl flex-col">
        <header className="flex items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center py-10 sm:py-14">
          <section className="w-full max-w-md rounded-[28px] border border-hairline bg-background/95 p-5 shadow-[0_30px_80px_-48px_rgba(23,105,224,0.48)] backdrop-blur sm:p-7">
            <div className="mb-7 text-center">
              <div className="mx-auto grid h-20 w-20 place-items-center overflow-hidden rounded-[22px] border border-blue-100 bg-white shadow-[0_16px_36px_-24px_rgba(23,105,224,0.75)] dark:border-white/10 dark:bg-white/95">
                <img
                  src="/assets/garhy-primary-brand.webp"
                  alt="GARHY Market"
                  width={256}
                  height={256}
                  decoding="async"
                  data-primary-brand-image
                  className="h-[68px] w-[68px] object-contain"
                />
              </div>
              <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#1769e0]">
                GARHY Market
              </p>
              <h1 className="mt-2 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                {title}
              </h1>
              <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                {description}
              </p>
            </div>

            {children}
          </section>
        </div>

        <footer
          className="pb-2 text-center text-[11px] text-muted-foreground"
          suppressHydrationWarning
        >
          © {new Date().getFullYear()} GARHY Market · store.garhy.tech
        </footer>
      </div>
    </main>
  );
}
