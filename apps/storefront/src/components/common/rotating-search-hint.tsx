import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";

export function RotatingSearchHint({ className = "" }: { className?: string }) {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);
  const [index, setIndex] = useState(0);
  const termRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    setIndex(0);
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % copy.searchTerms.length);
    }, 2200);

    return () => window.clearInterval(timer);
  }, [locale, copy.searchTerms.length]);

  useEffect(() => {
    const element = termRef.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = element.animate(
      [
        { opacity: 0, transform: "translateY(10px)" },
        { opacity: 1, transform: "translateY(0)" },
      ],
      {
        duration: 280,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      },
    );

    return () => animation.cancel();
  }, [locale, index]);

  return (
    <span
      className={`flex h-5 min-w-0 items-center overflow-hidden ${className}`}
      dir={copy.dir}
      aria-hidden="true"
    >
      <span className="shrink-0 text-muted-foreground/75">{copy.searchPrefix}&nbsp;</span>
      <span className="relative h-5 min-w-0 flex-1 overflow-hidden">
        <span
          ref={termRef}
          key={`${locale}-${index}`}
          className="absolute inset-x-0 top-0 truncate font-semibold leading-5 text-foreground/75"
        >
          {copy.searchTerms[index]}
        </span>
      </span>
    </span>
  );
}
