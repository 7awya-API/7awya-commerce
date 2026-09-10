import { lazy, Suspense, useEffect, useState } from "react";

const CartDrawer = lazy(() =>
  import("@/components/commerce/cart-drawer").then((module) => ({ default: module.CartDrawer })),
);
const FlyToCart = lazy(() =>
  import("@/components/commerce/fly-to-cart").then((module) => ({ default: module.FlyToCart })),
);
const Toaster = lazy(() =>
  import("@/components/ui/sonner").then((module) => ({ default: module.Toaster })),
);

export function DeferredCommerceEffects() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(() => setReady(true), { timeout: 350 });
      return () => window.cancelIdleCallback(idleId);
    }
    const timer = globalThis.setTimeout(() => setReady(true), 180);
    return () => globalThis.clearTimeout(timer);
  }, []);

  if (!ready) return null;
  return (
    <Suspense fallback={null}>
      <CartDrawer />
      <FlyToCart />
      <Toaster richColors position="top-center" />
    </Suspense>
  );
}
