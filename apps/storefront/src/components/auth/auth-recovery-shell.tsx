import type { ReactNode } from "react";

import { BrandMark } from "@/components/common/brand-mark";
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
    <main className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,_rgba(27,60,255,0.10),_transparent_34%),linear-gradient(180deg,#f8fbff_0%,#ffffff_46%,#f7f9fc_100%)] px-4 py-6 dark:bg-[radial-gradient(circle_at_top,_rgba(27,60,255,0.14),_transparent_34%),linear-gradient(180deg,#0b1020_0%,#080b12_55%,#06080d_100%)] sm:px-6 lg:px-8">
      <BrandMark className="pointer-events-none absolute -end-14 top-16 h-64 w-64 select-none opacity-[0.035] sm:end-4 sm:h-80 sm:w-80 dark:opacity-[0.055]" />
      <BrandMark className="pointer-events-none absolute -bottom-24 -start-24 h-72 w-72 select-none opacity-[0.025] sm:h-96 sm:w-96 dark:opacity-[0.04]" />

      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-3rem)] w-full max-w-6xl flex-col">
        <header className="flex items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-1">
            <LanguageToggle />
            <ThemeToggle />
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center py-10 sm:py-14">
          <section className="w-full max-w-md rounded-[28px] border border-hairline bg-background/95 p-5 shadow-[0_30px_80px_-48px_rgba(27,60,255,0.48)] backdrop-blur sm:p-7">
            <div className="mb-7 text-center">
              <BrandMark
                title="HΛW¥Λ × GΛRH¥ TΞCH"
                className="mx-auto h-20 w-20 drop-shadow-[0_16px_36px_rgba(27,60,255,0.45)]"
              />
              <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.24em] text-[#1b3cff] dark:text-[#8fb0ff]">
                HΛW¥Λ × GΛRH¥ TΞCH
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
          © {new Date().getFullYear()} HΛW¥Λ × GΛRH¥ TΞCH by GARHY TECH · store.garhy.tech
        </footer>
      </div>
    </main>
  );
}
