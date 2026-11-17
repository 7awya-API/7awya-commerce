import { Link } from "@tanstack/react-router";

import { useLanguage } from "@/hooks/use-language";

export function Logo({ className = "" }: { className?: string }) {
  const { locale } = useLanguage();
  const arabic = locale.toLowerCase().startsWith("ar");
  return (
    <Link
      to="/"
      className={`inline-flex min-w-0 shrink-0 items-center gap-2.5 ${className}`}
      aria-label="GARHY Market"
    >
      <img
        src="/assets/garhy-primary-brand.webp"
        alt=""
        aria-hidden="true"
        width={256}
        height={256}
        data-primary-brand-image
        className="h-11 w-11 shrink-0 rounded-xl object-contain shadow-[0_0_0_1px_rgba(24,91,255,0.22),0_7px_24px_-12px_rgba(24,91,255,0.6)] sm:h-12 sm:w-12"
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />

      <span className="hidden min-w-0 leading-none min-[430px]:block" aria-hidden="true">
        <span className="block whitespace-nowrap font-display text-[15px] font-extrabold tracking-[-0.03em] sm:text-base">
          <span className="text-foreground">GARHY</span>
          <span className="ms-1.5 text-brand">Market</span>
        </span>
        <span className="mt-1 block whitespace-nowrap text-[9px] font-bold tracking-[0.12em] text-muted-foreground">
          {arabic ? "من GARHY TECH" : "BY GARHY TECH"}
        </span>
      </span>
    </Link>
  );
}
