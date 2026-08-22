import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`inline-flex min-w-0 shrink-0 items-center gap-2.5 ${className}`}
      aria-label="GARHY TECH — GT Marketplace"
    >
      <img
        src="/assets/garhy-primary-brand.webp"
        alt="GARHY TECH"
        width={256}
        height={256}
        data-primary-brand-image
        className="h-11 w-11 shrink-0 rounded-xl object-contain shadow-[0_0_0_1px_rgba(24,91,255,0.22),0_7px_24px_-12px_rgba(24,91,255,0.6)] sm:h-12 sm:w-12"
        loading="eager"
        fetchPriority="high"
        decoding="async"
      />

      <span className="hidden min-w-0 leading-none min-[430px]:block">
        <span className="block whitespace-nowrap font-display text-[15px] font-extrabold tracking-[-0.03em] sm:text-base">
          <span className="text-foreground">GARHY</span>
          <span className="ms-1.5 text-brand">TECH</span>
        </span>
        <span className="mt-1 block whitespace-nowrap text-[9px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
          GT Marketplace
        </span>
      </span>
    </Link>
  );
}
