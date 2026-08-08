import { Link } from "@tanstack/react-router";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`flex items-center gap-2.5 ${className}`} aria-label="GARHY | HYPER">
      <img
        src="/assets/logo.png"
        alt="GARHY | HYPER"
        className="object-contain rounded-2xl shadow-soft h-10 w-10 sm:h-9 sm:w-9"
        loading="lazy"
        decoding="async"
      />
      <div className="flex flex-col leading-none">
        <span className="font-display text-[15px] font-extrabold tracking-tight">
          <span className="text-gradient-brand">GARHY</span>
          <span className="mx-1 text-muted-foreground/60 font-medium">«GT»</span>
          <span className="text-gradient-brand">TECH</span>
        </span>
        <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.22em] text-muted-foreground sm:block">
          AI-First Marketplace
        </span>
      </div>
    </Link>
  );
}
