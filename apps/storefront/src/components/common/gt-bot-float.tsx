import { Link } from "@tanstack/react-router";
import { Bot, LockKeyhole, Search, ShoppingBag, UserRound, X } from "lucide-react";
import { useEffect, useState } from "react";

import { useLanguage } from "@/hooks/use-language";

export function GTBotFloat() {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const arabic = locale.startsWith("ar");

  useEffect(() => {
    if (!open) return;

    let active = true;
    let unsubscribe: (() => void) | undefined;
    setAuthReady(false);

    // Keep the Supabase client and auth runtime out of the initial storefront
    // bundle. Authentication is relevant only after the user explicitly opens
    // GT BOT, so load it on demand and fail closed to the guest state.
    void import("@/integrations/supabase/client")
      .then(({ isSupabaseConfigured, supabase }) => {
        if (!active) return;

        if (!isSupabaseConfigured()) {
          setAuthenticated(false);
          setAuthReady(true);
          return;
        }

        void supabase.auth
          .getSession()
          .then(({ data }) => {
            if (!active) return;
            setAuthenticated(Boolean(data.session));
            setAuthReady(true);
          })
          .catch(() => {
            if (!active) return;
            setAuthenticated(false);
            setAuthReady(true);
          });

        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (!active) return;
          setAuthenticated(Boolean(session));
          setAuthReady(true);
        });
        unsubscribe = () => data.subscription.unsubscribe();
      })
      .catch(() => {
        if (!active) return;
        setAuthenticated(false);
        setAuthReady(true);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <div
      data-gt-bot-float
      className="fixed bottom-[calc(env(safe-area-inset-bottom)+76px)] start-4 z-[60] sm:bottom-6 sm:start-6"
    >
      {open && (
        <section
          id="gt-bot-storefront-dialog"
          role="dialog"
          aria-modal="false"
          aria-labelledby="gt-bot-storefront-title"
          className="absolute bottom-[calc(100%+12px)] start-0 w-[min(360px,calc(100vw-32px))] overflow-hidden rounded-3xl border border-hairline bg-background shadow-[0_24px_80px_-24px_rgba(0,0,0,0.55)]"
        >
          <header className="flex items-center justify-between gap-3 border-b border-hairline bg-neutral-950 px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-amber-300 text-neutral-950 shadow-[0_0_24px_rgba(252,211,77,0.2)]">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <strong id="gt-bot-storefront-title" className="block text-sm font-black">
                  GT BOT
                </strong>
                <span className="block truncate text-[11px] font-semibold text-white/60">
                  {arabic ? "مساعد GT Marketplace" : "GT Marketplace assistant"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={arabic ? "إغلاق GT BOT" : "Close GT BOT"}
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/60"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          <div className="space-y-4 p-4" dir={arabic ? "rtl" : "ltr"}>
            <div className="rounded-2xl border border-amber-300/20 bg-amber-300/[0.06] p-4">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-amber-300/15 text-amber-500">
                  <LockKeyhole className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-extrabold">
                    {!authReady
                      ? arabic
                        ? "جاري التحقق من الحساب"
                        : "Checking account"
                      : authenticated
                        ? arabic
                          ? "أنت مسجل الدخول"
                          : "You are signed in"
                        : arabic
                          ? "GT BOT متاح للأعضاء فقط"
                          : "GT BOT is for members only"}
                  </p>
                  <p className="mt-1 text-xs leading-6 text-muted-foreground">
                    {!authReady
                      ? arabic
                        ? "لحظة واحدة للتحقق من جلسة GT Marketplace."
                        : "Checking your GT Marketplace session."
                      : authenticated
                        ? arabic
                          ? "واجهة GT BOT جاهزة، لكن هذه المعاينة المعزولة لا ترسل طلبات AI حتى يتم توصيل WordPress origin المحمي."
                          : "The GT BOT interface is ready, but this isolated preview does not send AI requests until the protected WordPress origin is connected."
                        : arabic
                          ? "سجّل الدخول أو أنشئ حسابًا لاستخدام مساعد GARHY TECH. الزائر لا يستهلك أي رصيد AI."
                          : "Sign in or create an account to use the GARHY TECH assistant. Guests never consume AI credits."}
                  </p>
                </div>
              </div>
            </div>

            <p className="text-xs leading-6 text-muted-foreground">
              {arabic
                ? "نطاق GT BOT مخصص للمتجر والمنتجات والأسعار والتوفر والطلبات والسياسات والدعم فقط."
                : "GT BOT is limited to the store, products, pricing, availability, orders, policies and support."}
            </p>

            <div className="grid grid-cols-3 gap-2">
              <Link
                to="/search"
                className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface px-2 text-center text-[11px] font-bold transition-colors hover:border-amber-300/35 hover:bg-amber-300/[0.04]"
              >
                <Search className="h-4 w-4 text-amber-500" aria-hidden="true" />
                {arabic ? "البحث" : "Search"}
              </Link>
              <Link
                to="/cart"
                className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface px-2 text-center text-[11px] font-bold transition-colors hover:border-amber-300/35 hover:bg-amber-300/[0.04]"
              >
                <ShoppingBag className="h-4 w-4 text-amber-500" aria-hidden="true" />
                {arabic ? "السلة" : "Cart"}
              </Link>
              <Link
                to="/account"
                className="flex min-h-20 flex-col items-center justify-center gap-2 rounded-2xl border border-hairline bg-surface px-2 text-center text-[11px] font-bold transition-colors hover:border-amber-300/35 hover:bg-amber-300/[0.04]"
              >
                <UserRound className="h-4 w-4 text-amber-500" aria-hidden="true" />
                {arabic ? "حسابي" : "Account"}
              </Link>
            </div>

            {authReady && !authenticated && (
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="flex min-h-11 w-full items-center justify-center rounded-xl bg-neutral-950 px-4 text-sm font-extrabold text-white transition-transform hover:-translate-y-px focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/50"
              >
                {arabic ? "تسجيل الدخول / إنشاء حساب" : "Sign in / Create account"}
              </Link>
            )}
          </div>
        </section>
      )}

      <button
        type="button"
        aria-controls="gt-bot-storefront-dialog"
        aria-expanded={open}
        aria-label={arabic ? "فتح GT BOT" : "Open GT BOT"}
        onClick={() => setOpen((value) => !value)}
        className="group flex items-center gap-2 rounded-full border border-amber-300/35 bg-neutral-950 px-4 py-3 text-white shadow-[0_12px_40px_-8px_rgba(0,0,0,0.55)] backdrop-blur-md transition-all hover:scale-105 hover:border-amber-300/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/50"
      >
        <span className="relative grid h-6 w-6 place-items-center">
          <span
            className="absolute inset-0 animate-ping rounded-full bg-amber-300/20"
            aria-hidden="true"
          />
          <Bot className="relative h-5 w-5 text-amber-300" aria-hidden="true" />
        </span>
        <span className="hidden text-sm font-extrabold sm:inline">GT BOT</span>
      </button>
    </div>
  );
}
