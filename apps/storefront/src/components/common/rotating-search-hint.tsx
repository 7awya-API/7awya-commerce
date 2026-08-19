import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLanguage } from "@/hooks/use-language";
import { getMarketExperience } from "@/lib/commerce/market-experience";

export function RotatingSearchHint({ className = "" }: { className?: string }) {
  const { locale } = useLanguage();
  const copy = getMarketExperience(locale);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % copy.searchTerms.length);
    }, 2200);

    return () => window.clearInterval(timer);
  }, [locale, copy.searchTerms.length]);

  return (
    <span
      className={`flex h-5 min-w-0 items-center overflow-hidden ${className}`}
      dir={copy.dir}
      aria-hidden="true"
    >
      <span className="shrink-0 text-muted-foreground/75">{copy.searchPrefix}&nbsp;</span>
      <span className="relative h-5 min-w-0 flex-1 overflow-hidden">
        <AnimatePresence initial={false} mode="wait">
          <motion.span
            key={`${locale}-${index}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-x-0 top-0 truncate font-semibold leading-5 text-foreground/75"
          >
            {copy.searchTerms[index]}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
