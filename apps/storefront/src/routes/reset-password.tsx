import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  ShieldAlert,
} from "lucide-react";
import { useEffect, useState } from "react";

import { AuthRecoveryShell } from "@/components/auth/auth-recovery-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/hooks/use-language";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — HΛW¥Λ × GΛRH¥ TΞCH" },
      {
        name: "description",
        content: "Secure HΛW¥Λ × GΛRH¥ TΞCH password reset.",
      },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ResetPasswordPage,
});

type RecoveryState = "checking" | "ready" | "invalid" | "saving" | "success";

function ResetPasswordPage() {
  const { lang } = useLanguage();
  const navigate = useNavigate();
  const arabic = lang === "ar";
  const [state, setState] = useState<RecoveryState>("checking");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let active = true;
    let recoveryEventSeen = false;

    const { data: subscription } = supabase.auth.onAuthStateChange((event, session) => {
      if (!active) return;
      if (event === "PASSWORD_RECOVERY") recoveryEventSeen = true;
      if (
        session &&
        (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN" || event === "INITIAL_SESSION")
      ) {
        setState("ready");
      }
    });

    const timer = window.setTimeout(() => {
      void supabase.auth
        .getSession()
        .then(({ data, error }) => {
          if (!active) return;
          if (!error && data.session) {
            setState("ready");
            return;
          }
          if (!recoveryEventSeen) setState("invalid");
        })
        .catch(() => {
          if (active && !recoveryEventSeen) setState("invalid");
        });
    }, 250);

    return () => {
      active = false;
      window.clearTimeout(timer);
      subscription.subscription.unsubscribe();
    };
  }, []);

  const cleanRecoveryUrl = () => {
    if (typeof window === "undefined") return;
    const cleanUrl = `${window.location.origin}${window.location.pathname}`;
    window.history.replaceState(window.history.state, "", cleanUrl);
  };

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (password.length < 8) {
      setErrorMessage(
        arabic
          ? "يجب أن تتكون كلمة المرور من 8 أحرف على الأقل."
          : "Password must be at least 8 characters.",
      );
      return;
    }

    if (password.length > 128) {
      setErrorMessage(arabic ? "كلمة المرور طويلة جدًا." : "Password is too long.");
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage(arabic ? "كلمتا المرور غير متطابقتين." : "Passwords do not match.");
      return;
    }

    setState("saving");
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        const message =
          error.status === 401 || error.status === 403
            ? arabic
              ? "رابط إعادة التعيين غير صالح أو انتهت صلاحيته. اطلب رابطًا جديدًا."
              : "This reset link is invalid or expired. Request a new one."
            : arabic
              ? "تعذر تحديث كلمة المرور الآن. حاول مجددًا."
              : "We could not update your password. Try again.";
        setErrorMessage(message);
        setState(error.status === 401 || error.status === 403 ? "invalid" : "ready");
        return;
      }

      cleanRecoveryUrl();
      await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
      setPassword("");
      setConfirmPassword("");
      setState("success");
    } catch {
      setErrorMessage(
        arabic
          ? "تعذر الوصول إلى خدمة الحساب. تحقق من الاتصال ثم حاول مجددًا."
          : "We could not reach the account service. Check your connection and try again.",
      );
      setState("ready");
    }
  };

  const title = arabic ? "أنشئ كلمة مرور جديدة" : "Choose a new password";
  const description = arabic
    ? "استخدم كلمة مرور قوية ومختلفة عن كلمات المرور التي تستخدمها في خدمات أخرى."
    : "Use a strong password that you do not reuse on other services.";

  if (state === "checking") {
    return (
      <AuthRecoveryShell title={title} description={description}>
        <div
          className="flex min-h-44 flex-col items-center justify-center text-center"
          role="status"
          aria-live="polite"
        >
          <Loader2 className="h-6 w-6 animate-spin text-[#ff7621]" aria-hidden />
          <p className="mt-3 text-sm font-semibold text-muted-foreground">
            {arabic ? "جارٍ التحقق من رابط الاستعادة..." : "Verifying your recovery link..."}
          </p>
        </div>
      </AuthRecoveryShell>
    );
  }

  if (state === "invalid") {
    return (
      <AuthRecoveryShell title={title} description={description}>
        <div className="space-y-5">
          <div
            className="rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/60 dark:bg-amber-950/25"
            role="alert"
          >
            <div className="flex items-start gap-3">
              <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden />
              <div>
                <p className="text-sm font-bold text-amber-950 dark:text-amber-100">
                  {arabic ? "الرابط غير صالح أو انتهت صلاحيته" : "This link is invalid or expired"}
                </p>
                <p className="mt-1 text-xs leading-5 text-amber-900/75 dark:text-amber-100/75">
                  {arabic
                    ? "اطلب رابط إعادة تعيين جديدًا للحفاظ على أمان حسابك."
                    : "Request a new reset link to securely continue."}
                </p>
              </div>
            </div>
          </div>
          <Link
            to="/forgot-password"
            className="flex min-h-11 items-center justify-center rounded-xl bg-[#ff7621] px-4 text-sm font-bold text-white shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621]/35 focus-visible:ring-offset-2"
          >
            {arabic ? "طلب رابط جديد" : "Request a new link"}
          </Link>
          <Link
            to="/auth"
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold text-[#ff7621] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621]/30"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
            {arabic ? "العودة لتسجيل الدخول" : "Back to sign in"}
          </Link>
        </div>
      </AuthRecoveryShell>
    );
  }

  if (state === "success") {
    return (
      <AuthRecoveryShell title={title} description={description}>
        <div className="space-y-5 text-center" role="status" aria-live="polite">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300">
            <CheckCircle2 className="h-7 w-7" aria-hidden />
          </div>
          <div>
            <p className="font-display text-xl font-semibold">
              {arabic ? "تم تحديث كلمة المرور" : "Password updated"}
            </p>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {arabic
                ? "يمكنك الآن تسجيل الدخول باستخدام كلمة المرور الجديدة."
                : "You can now sign in with your new password."}
            </p>
          </div>
          <Button
            type="button"
            className="min-h-11 w-full"
            onClick={() => void navigate({ to: "/auth", replace: true })}
          >
            {arabic ? "تسجيل الدخول" : "Sign in"}
          </Button>
        </div>
      </AuthRecoveryShell>
    );
  }

  return (
    <AuthRecoveryShell title={title} description={description}>
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div className="space-y-2">
          <Label htmlFor="new-password">{arabic ? "كلمة المرور الجديدة" : "New password"}</Label>
          <div className="relative">
            <Input
              id="new-password"
              name="new-password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              autoFocus
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={state === "saving"}
              minLength={8}
              maxLength={128}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby="password-requirements reset-error"
              className="pe-12"
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              disabled={state === "saving"}
              aria-label={
                showPassword
                  ? arabic
                    ? "إخفاء كلمة المرور"
                    : "Hide password"
                  : arabic
                    ? "إظهار كلمة المرور"
                    : "Show password"
              }
              className="absolute inset-y-0 end-0 grid w-11 place-items-center rounded-e-md text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621]/30"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden />
              ) : (
                <Eye className="h-4 w-4" aria-hidden />
              )}
            </button>
          </div>
          <p id="password-requirements" className="text-[11px] leading-5 text-muted-foreground">
            {arabic ? "8 أحرف على الأقل، وبحد أقصى 128 حرفًا." : "Use 8–128 characters."}
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirm-password">
            {arabic ? "تأكيد كلمة المرور" : "Confirm password"}
          </Label>
          <div className="relative">
            <Input
              id="confirm-password"
              name="confirm-password"
              type={showConfirmPassword ? "text" : "password"}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              disabled={state === "saving"}
              minLength={8}
              maxLength={128}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby="reset-error"
              className="pe-12"
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword((value) => !value)}
              disabled={state === "saving"}
              aria-label={
                showConfirmPassword
                  ? arabic
                    ? "إخفاء تأكيد كلمة المرور"
                    : "Hide password confirmation"
                  : arabic
                    ? "إظهار تأكيد كلمة المرور"
                    : "Show password confirmation"
              }
              className="absolute inset-y-0 end-0 grid w-11 place-items-center rounded-e-md text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff7621]/30"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4" aria-hidden />
              ) : (
                <Eye className="h-4 w-4" aria-hidden />
              )}
            </button>
          </div>
        </div>

        <div id="reset-error" className="min-h-5 text-xs" aria-live="polite">
          {errorMessage ? (
            <p role="alert" className="font-semibold text-destructive">
              {errorMessage}
            </p>
          ) : null}
        </div>

        <Button type="submit" className="min-h-11 w-full" disabled={state === "saving"}>
          {state === "saving" ? (
            <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <LockKeyhole className="me-2 h-4 w-4" aria-hidden />
          )}
          {state === "saving"
            ? arabic
              ? "جارٍ الحفظ..."
              : "Saving..."
            : arabic
              ? "حفظ كلمة المرور الجديدة"
              : "Save new password"}
        </Button>
      </form>
    </AuthRecoveryShell>
  );
}
