import { useEffect, useRef, useState } from "react";
import { useLanguage } from "@/hooks/use-language";
import {
  getMarketExperience,
  MARKET_CATEGORY_KEYS,
} from "@/lib/commerce/market-experience";

const ROTATION_INTERVAL_MS = 1000;

export function RotatingSearchHint({ className = "" }: { className?: string }) {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);
  const categoryNames = MARKET_CATEGORY_KEYS.map((key) => copy.universe.labels[key]);
  const [index, setIndex] = useState(0);
  const termRef = useRef<HTMLSpanElement>(null);
  const activeCategory = categoryNames[index] ?? categoryNames[0] ?? "";

  useEffect(() => {
    setIndex(0);
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % MARKET_CATEGORY_KEYS.length);
    }, ROTATION_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [locale]);

  useEffect(() => {
    const element = termRef.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const animation = element.animate(
      [
        { opacity: 0, transform: "translateY(7px)", filter: "blur(2px)" },
        { opacity: 1, transform: "translateY(0)", filter: "blur(0)" },
      ],
      {
        duration: 260,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "both",
      },
    );

    return () => animation.cancel();
  }, [locale, index]);

  return (
    <span
      className={`flex h-5 min-w-0 items-center overflow-hidden whitespace-nowrap ${className}`}
      dir={copy.dir}
      aria-hidden="true"
      data-search-category-count={MARKET_CATEGORY_KEYS.length}
      data-search-rotation-ms={ROTATION_INTERVAL_MS}
    >
      <span className="shrink-0 font-semibold text-muted-foreground">{copy.searchPrefix}</span>
      <span className="relative ms-1.5 h-5 min-w-0 flex-1 overflow-hidden">
        <span
          ref={termRef}
          key={`${locale}-${index}`}
          className="absolute inset-x-0 top-0 truncate font-extrabold leading-5 text-[#1769e0] dark:text-sky-300"
        >
          {activeCategory}
        </span>
      </span>
    </span>
  );
}
