import { useEffect, useState } from "react";

import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience, MARKET_CATEGORY_KEYS } from "@/lib/commerce/market-experience";

const TYPE_INTERVAL_MS = 72;
const FIRST_CHARACTER_DELAY_MS = 240;
const DELETE_INTERVAL_MS = 36;
const HOLD_INTERVAL_MS = 1250;
const NEXT_CATEGORY_GAP_MS = 180;

type TypewriterPhase = "typing" | "deleting";

export function RotatingSearchHint({ className = "" }: { className?: string }) {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);
  const categoryNames = MARKET_CATEGORY_KEYS.map((key) => copy.universe.labels[key]);
  const [index, setIndex] = useState(0);
  const [visibleLength, setVisibleLength] = useState(0);
  const [phase, setPhase] = useState<TypewriterPhase>("typing");
  const activeCategory = categoryNames[index] ?? categoryNames[0] ?? "";
  const activeCharacters = Array.from(activeCategory);
  const visibleCategory = activeCharacters.slice(0, visibleLength).join("");

  useEffect(() => {
    setIndex(0);
    setVisibleLength(0);
    setPhase("typing");
  }, [locale]);

  useEffect(() => {
    if (!activeCategory) return undefined;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      if (visibleLength !== activeCharacters.length) setVisibleLength(activeCharacters.length);
      return undefined;
    }

    let delay =
      phase === "typing" && visibleLength === 0 ? FIRST_CHARACTER_DELAY_MS : TYPE_INTERVAL_MS;
    let next: () => void;

    if (phase === "typing") {
      if (visibleLength < activeCharacters.length) {
        next = () => setVisibleLength((current) => Math.min(current + 1, activeCharacters.length));
      } else {
        delay = HOLD_INTERVAL_MS;
        next = () => setPhase("deleting");
      }
    } else if (visibleLength > 0) {
      delay = DELETE_INTERVAL_MS;
      next = () => setVisibleLength((current) => Math.max(current - 1, 0));
    } else {
      delay = NEXT_CATEGORY_GAP_MS;
      next = () => {
        setIndex((current) => (current + 1) % categoryNames.length);
        setPhase("typing");
      };
    }

    const timer = window.setTimeout(next, delay);
    return () => window.clearTimeout(timer);
  }, [activeCategory, activeCharacters.length, categoryNames.length, phase, visibleLength]);

  return (
    <span
      className={`inline-flex h-full min-h-0 min-w-0 self-stretch items-center overflow-hidden whitespace-nowrap leading-none ${className}`}
      dir={copy.dir}
      aria-hidden="true"
      data-search-animation="typewriter"
      data-search-category-count={categoryNames.length}
      data-search-type-ms={TYPE_INTERVAL_MS}
      data-search-delete-ms={DELETE_INTERVAL_MS}
      data-search-hold-ms={HOLD_INTERVAL_MS}
      data-search-category-index={index}
      data-search-phase={phase}
    >
      <span
        className="inline-flex h-full shrink-0 items-center text-[10px] font-semibold leading-none tracking-normal text-muted-foreground sm:text-[11px]"
        data-search-prefix
      >
        {copy.searchPrefix}
      </span>
      <span className="ms-1.5 inline-flex h-full min-w-0 flex-1 items-center overflow-hidden">
        <span
          className="min-w-0 truncate text-[12px] font-bold leading-none tracking-tight text-[#1769e0] dark:text-sky-300 sm:text-[13px] md:text-sm"
          data-search-typed-category
          data-typed-length={visibleLength}
        >
          {visibleCategory}
        </span>
        <span
          className="ms-0.5 h-[1em] w-px shrink-0 animate-pulse bg-[#1769e0] dark:bg-sky-300 motion-reduce:hidden"
          aria-hidden
          data-search-typewriter-caret
        />
      </span>
    </span>
  );
}
