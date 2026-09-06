import { lazy, Suspense, useEffect, useState, type CSSProperties } from "react";

import type { CatalogProduct } from "@/lib/api/catalog.functions";

const GTPremiumDiscovery = lazy(() =>
  import("@/components/home/gt-premium-discovery").then((module) => ({
    default: module.GTPremiumDiscovery,
  })),
);
const MarketplaceUniverse = lazy(() =>
  import("@/components/home/marketplace-universe").then((module) => ({
    default: module.MarketplaceUniverse,
  })),
);
const MerchandisingRails = lazy(() =>
  import("@/components/home/merchandising-rails").then((module) => ({
    default: module.MerchandisingRails,
  })),
);
const SiteFooter = lazy(() =>
  import("@/components/layout/site-footer").then((module) => ({ default: module.SiteFooter })),
);

type DeferredHomeSectionsProps = {
  bestSellers: CatalogProduct[];
  newArrivals: CatalogProduct[];
  recommended: CatalogProduct[];
  trending: CatalogProduct[];
  footerStyle: CSSProperties;
};

type ViewportMode = "pending" | "mobile" | "desktop";

export function DeferredHomeSections(props: DeferredHomeSectionsProps) {
  const [mode, setMode] = useState<ViewportMode>("pending");

  useEffect(() => {
    const media = window.matchMedia("(min-width: 768px)");
    let timer: ReturnType<typeof setTimeout> | null = null;
    let idleId: number | null = null;

    const cancel = () => {
      if (timer !== null) globalThis.clearTimeout(timer);
      if (idleId !== null && "cancelIdleCallback" in window) window.cancelIdleCallback(idleId);
      timer = null;
      idleId = null;
    };

    const schedule = () => {
      cancel();
      const nextMode: ViewportMode = media.matches ? "desktop" : "mobile";
      if ("requestIdleCallback" in window) {
        idleId = window.requestIdleCallback(() => setMode(nextMode), { timeout: 450 });
      } else {
        timer = globalThis.setTimeout(() => setMode(nextMode), 220);
      }
    };

    schedule();
    media.addEventListener("change", schedule);
    return () => {
      cancel();
      media.removeEventListener("change", schedule);
    };
  }, []);

  if (mode === "pending") return null;

  return (
    <Suspense fallback={null}>
      {mode === "mobile" ? (
        <div className="md:hidden">
          <GTPremiumDiscovery />
        </div>
      ) : (
        <>
          <div className="hidden md:block">
            <GTPremiumDiscovery />
            <MarketplaceUniverse />
            <MerchandisingRails
              bestSellers={props.bestSellers}
              newArrivals={props.newArrivals}
              recommended={props.recommended}
              trending={props.trending}
            />
          </div>
          <div className="hidden md:block" style={props.footerStyle}>
            <SiteFooter />
          </div>
        </>
      )}
    </Suspense>
  );
}
