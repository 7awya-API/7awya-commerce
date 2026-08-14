import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`flex items-center gap-2.5 ${className}`}
      aria-label="GT Marketplace — GARHY TECH"
    >
      <img
        src="/assets/gt-marketplace-brand-96.webp"
        alt=""
        width={96}
        height={96}
        className="gt-brand-mark h-10 w-10 rounded-xl object-contain shadow-soft sm:h-9 sm:w-9"
        decoding="async"
        fetchPriority="high"
      />
      <div className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-extrabold tracking-tight text-foreground">
          GT Marketplace
        </span>
        <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.22em] text-muted-foreground sm:block">
          GARHY TECH
        </span>
      </div>
    </Link>
  );
}
