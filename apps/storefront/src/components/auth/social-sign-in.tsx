import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { useLanguage } from "@/hooks/use-language";
import { supabase } from "@/integrations/supabase/client";

type OAuthProvider = "google" | "github";

function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.63h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.8z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.96-1.07 7.94-2.9l-3.88-3.01c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.28v3.11A12 12 0 0 0 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.29 14.29A7.2 7.2 0 0 1 4.91 12c0-.8.14-1.57.38-2.29V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4.01-3.11z"
      />
      <path
        fill="#EA4335"
        d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4.01 3.11C6.23 6.88 8.88 4.77 12 4.77z"
      />
    </svg>
  );
}

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="currentColor" aria-hidden>
      <path d="M12 .5a11.5 11.5 0 0 0-3.64 22.41c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.71 1.26 3.37.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.29 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.8 1.19 1.83 1.19 3.09 0 4.42-2.7 5.39-5.26 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 12 .5z" />
    </svg>
  );
}

/**
 * One-tap sign-in with Google or GitHub through Supabase OAuth (PKCE).
 * The provider redirects back to /account, where the browser client completes
 * the code exchange; first-time customers get an account automatically.
 */
export function SocialSignIn() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [pending, setPending] = useState<OAuthProvider | null>(null);

  const start = async (provider: OAuthProvider) => {
    if (pending) return;
    setPending(provider);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: { redirectTo: `${window.location.origin}/account` },
      });
      if (error) throw error;
    } catch {
      setPending(null);
      toast.error(
        arabic
          ? "تعذر بدء تسجيل الدخول الآن. حاول مرة أخرى بعد قليل."
          : "Could not start sign-in right now. Please try again shortly.",
      );
    }
  };

  const buttonClass =
    "flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-neutral-200 bg-white px-4 text-sm font-bold text-neutral-900 shadow-sm transition-[transform,background-color,border-color] hover:border-neutral-300 hover:bg-neutral-50 active:scale-[.985] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/35 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/15 dark:bg-white/5 dark:text-white dark:hover:bg-white/10";

  return (
    <div className="mt-6" data-social-sign-in>
      <div className="flex items-center gap-3" aria-hidden>
        <span className="h-px flex-1 bg-neutral-200 dark:bg-white/10" />
        <span className="text-[11px] font-bold text-neutral-500 dark:text-neutral-400">
          {arabic ? "أو تابع باستخدام" : "or continue with"}
        </span>
        <span className="h-px flex-1 bg-neutral-200 dark:bg-white/10" />
      </div>
      <div className="mt-4 grid gap-2.5">
        <button
          type="button"
          className={buttonClass}
          onClick={() => void start("google")}
          disabled={pending !== null}
          data-oauth-provider="google"
        >
          {pending === "google" ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <GoogleMark />
          )}
          {arabic ? "المتابعة باستخدام Google" : "Continue with Google"}
        </button>
        <button
          type="button"
          className={buttonClass}
          onClick={() => void start("github")}
          disabled={pending !== null}
          data-oauth-provider="github"
        >
          {pending === "github" ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <GitHubMark />
          )}
          {arabic ? "المتابعة باستخدام GitHub" : "Continue with GitHub"}
        </button>
      </div>
    </div>
  );
}
