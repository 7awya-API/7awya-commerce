import { Link, useRouterState } from "@tanstack/react-router";
import { KeyRound, LockKeyhole } from "lucide-react";
import { lazy, Suspense, useEffect, useState } from "react";

import { useLanguage } from "@/hooks/use-language";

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

function AuthMethodShortcut() {
  const { lang } = useLanguage();
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  if (pathname !== "/auth") return null;

  return (
    <aside
      aria-label={lang === "ar" ? "طرق تسجيل الدخول" : "Sign-in methods"}
      className="fixed inset-x-3 bottom-20 z-[120] mx-auto max-w-md rounded-2xl border border-blue-100 bg-white/95 p-3 shadow-[0_18px_50px_-24px_rgba(23,105,224,.55)] backdrop-blur-sm lg:bottom-6 dark:border-blue-900/60 dark:bg-background/95"
      data-auth-method-shortcut
    >
      <div className="flex items-center gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#1769e0]/10 text-[#1769e0]">
          <LockKeyhole className="h-5 w-5" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-black text-foreground">
            {lang === "ar" ? "اختر طريقة الدخول المناسبة" : "Choose how you want to sign in"}
          </p>
          <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground">
            {lang === "ar"
              ? "استخدم كلمة المرور في النموذج الحالي، أو ادخل سريعًا برمز OTP عبر البريد."
              : "Use your password in the current form, or sign in quickly with an email OTP."}
          </p>
        </div>
        <Link
          to="/otp"
          className="inline-flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#1769e0] px-3 text-xs font-black text-white shadow-sm transition-opacity hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35 focus-visible:ring-offset-2"
        >
          <KeyRound className="h-4 w-4" aria-hidden />
          {lang === "ar" ? "OTP" : "OTP"}
        </Link>
      </div>
    </aside>
  );
}

export function DeferredGlobalUI() {
  const ready = useIdleReady();
  if (!ready) return null;

  return (
    <Suspense fallback={null}>
      <AuthMethodShortcut />
      <ContactDirectoryFooter />
      <GTBotPanel />
    </Suspense>
  );
}
