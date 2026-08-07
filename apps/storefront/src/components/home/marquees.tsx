import { useEffect, useRef } from "react";
import { motion, useAnimation } from "framer-motion";
import { useLanguage } from "@/hooks/use-language";

const MARQUEE_ITEMS = [
  "AI Gadgets",
  "Smart Home",
  "Wearables",
  "Health Tech",
  "Gaming",
  "Robotics",
  "Drones",
  "Smartphones",
  "Laptops",
  "Audio",
];

function MarqueeRow({
  items,
  reverse,
  pauseOnHover = true,
}: {
  items: string[];
  reverse: boolean;
  pauseOnHover?: boolean;
}) {
  const controls = useAnimation();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    controls.start({
      x: reverse ? [0, 1000] : [1000, 0],
      transition: {
        x: {
          repeat: Infinity,
          repeatType: "loop" as const,
          duration: 40,
          ease: "linear" as const,
        },
      },
    });
  }, [controls, reverse]);

  const animationConfig = {
    x: reverse ? [0, 1000] : [1000, 0],
    transition: {
      x: {
        repeat: Infinity,
        repeatType: "loop" as const,
        duration: 40,
        ease: "linear" as const,
      },
    },
  };

  const onMouseEnter = () => {
    if (pauseOnHover) controls.stop();
  };

  const onMouseLeave = () => {
    if (pauseOnHover) controls.start(animationConfig);
  };

  return (
    <div className="overflow-hidden whitespace-nowrap">
      <motion.div
        ref={containerRef}
        className="inline-flex gap-10"
        animate={controls}
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        aria-label="Product marquee"
        role="list"
      >
        {items.concat(items).map((item, i) => (
          <span
            key={`${item}-${i}`}
            className="text-lg font-semibold text-muted-foreground"
            role="listitem"
            tabIndex={0}
          >
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function Marquees() {
  const { lang } = useLanguage();

  const row1 = MARQUEE_ITEMS;
  const row2 = [...MARQUEE_ITEMS].reverse();
  const row3 = MARQUEE_ITEMS;

  return (
    <section
      aria-label={lang === "ar" ? "شارات المنتجات" : "Product Marquees"}
      className="mx-auto max-w-7xl py-12 px-6"
    >
      <MarqueeRow items={row1} reverse={false} />
      <MarqueeRow items={row2} reverse={true} />
      <MarqueeRow items={row3} reverse={false} />
    </section>
  );
}
