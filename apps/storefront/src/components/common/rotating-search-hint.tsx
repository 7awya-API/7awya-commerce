import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { useLanguage } from "@/hooks/use-language";

const AR_TERMS = [
  "هواتف وآيفون",
  "لابتوبات وأجهزة كمبيوتر",
  "سماعات وإكسسوارات",
  "ألعاب وبلايستيشن",
  "منتجات GARHY TECH",
];

const EN_TERMS = [
  "phones and iPhone",
  "laptops and computers",
  "headphones and accessories",
  "gaming and PlayStation",
  "GARHY TECH products",
];

export function RotatingSearchHint({ className = "" }: { className?: string }) {
  const { lang } = useLanguage();
  const terms = lang === "ar" ? AR_TERMS : EN_TERMS;
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % terms.length);
    }, 2300);

    return () => window.clearInterval(timer);
  }, [lang, terms.length]);

  return (
    <span className={`relative block h-5 min-w-0 overflow-hidden ${className}`} aria-hidden="true">
      <AnimatePresence initial={false} mode="wait">
        <motion.span
          key={`${lang}-${index}`}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-x-0 top-0 truncate leading-5"
        >
          <span className="text-muted-foreground/75">
            {lang === "ar" ? "ابحث عن " : "Search for "}
          </span>
          <span className="font-semibold text-foreground/75">{terms[index]}</span>
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
