import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useLanguage } from "@/hooks/use-language";

const AR_TERMS = ["الهواتف", "اللابتوبات", "الألعاب", "الشاشات", "Apple", "Samsung"];
const EN_TERMS = ["phones", "laptops", "gaming", "monitors", "Apple", "Samsung"];

export function RotatingSearchPrompt({ active = true }: { active?: boolean }) {
  const { lang } = useLanguage();
  const reduceMotion = useReducedMotion();
  const terms = useMemo(() => (lang === "ar" ? AR_TERMS : EN_TERMS), [lang]);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    if (!active || reduceMotion) return;

    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % terms.length);
    }, 1000);

    return () => window.clearInterval(timer);
  }, [active, reduceMotion, terms]);

  if (!active) return null;

  const prefix = lang === "ar" ? "بحث عن" : "Search for";

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute inset-y-0 start-11 end-24 flex items-center overflow-hidden text-sm text-muted-foreground"
    >
      <span className="shrink-0">{prefix}&nbsp;</span>
      <span className="relative inline-grid min-w-[9.5ch] overflow-hidden">
        <AnimatePresence initial={false} mode="wait">
          <motion.span
            key={`${lang}-${terms[index]}`}
            initial={reduceMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduceMotion ? undefined : { opacity: 0, y: -5 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className="col-start-1 row-start-1 truncate font-semibold text-foreground/70"
          >
            {terms[index]}
          </motion.span>
        </AnimatePresence>
      </span>
    </span>
  );
}
