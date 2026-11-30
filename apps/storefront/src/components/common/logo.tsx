import { Link } from "@tanstack/react-router";

import { BrandMark, BrandWordmark } from "@/components/common/brand-mark";
import { STORE_DISPLAY_NAME } from "@/lib/brand";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      to="/"
      className={`inline-flex min-w-0 shrink-0 items-center gap-2.5 text-foreground ${className}`}
      aria-label={STORE_DISPLAY_NAME}
    >
      <BrandMark className="h-10 w-10 shrink-0 drop-shadow-[0_8px_18px_rgba(27,60,255,0.35)] sm:h-11 sm:w-11" />
      <BrandWordmark className="hidden h-8 w-auto min-[430px]:block sm:h-9" />
    </Link>
  );
}
