import { lazy, Suspense, useEffect, useState } from "react";

const ContactDirectoryFooter = lazy(() =>
  import("@/components/layout/contact-directory-footer").then((module) => ({
    default: module.ContactDirectoryFooter,
  })),
);
const GTBotPanel = lazy(() =>
  import("@/components/common/gt-bot-float").then((module) => ({ default: module.GTBotPanel })),
);

function useIdleReady(timeout = 700) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return undefined;

    if ("requestIdleCallback" in window) {
      const idleId = window.requestIdleCallback(() => setReady(true), { timeout });
      return () => window.cancelIdleCallback(idleId);
    }

    const timer = globalThis.setTimeout(() => setReady(true), Math.min(timeout, 250));
    return () => globalThis.clearTimeout(timer);
  }, [timeout]);

  return ready;
}

export function DeferredGlobalUI() {
  const ready = useIdleReady();
  if (!ready) return null;

  return (
    <Suspense fallback={null}>
      <ContactDirectoryFooter />
      <GTBotPanel />
    </Suspense>
  );
}
