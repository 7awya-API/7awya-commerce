import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";

import { pageTitle } from "@/lib/brand";
import { AuthRecoveryShell } from "@/components/auth/auth-recovery-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/hooks/use-language";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: pageTitle("Reset password") },
      {
        name: "description",
        content: "Secure Hawiya Store password recovery.",
      },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: ForgotPasswordPage,
});

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function ForgotPasswordPage() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const title = arabic ? "استعادة كلمة المرور" : "Reset your password";
  const description = arabic
    ? "أدخل بريدك الإلكتروني وسنرسل تعليمات آمنة لإعادة تعيين كلمة المرور."
    : "Enter your email and we’ll send secure instructions to reset your password.";

  const genericSuccess = arabic
    ? "إذا كان البريد الإلكتروني مرتبطًا بحساب، فسيتم إرسال تعليمات إعادة تعيين كلمة المرور."
    : "If the email is linked to an account, password reset instructions will be sent.";

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalized = normalizeEmail(email);
    setErrorMessage("");

    if (!isValidEmail(normalized)) {
      setErrorMessage(arabic ? "أدخل بريدًا إلكترونيًا صالحًا." : "Enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const redirectTo = `${window.location.origin}/reset-password`;
      const { error } = await supabase.auth.resetPasswordForEmail(normalized, { redirectTo });

      if (error) {
        if (
          error.status === 429 ||
          error.code === "over_request_rate_limit" ||
          error.code === "over_email_send_rate_limit"
        ) {
          setErrorMessage(
            arabic
              ? "تم إرسال طلبات كثيرة. انتظر قليلًا ثم أعد المحاولة."
              : "Too many requests. Wait a moment, then try again.",
          );
          return;
        }

        if (typeof error.status === "number" && error.status >= 500) {
          setErrorMessage(
            arabic
              ? "خدمة استعادة كلمة المرور غير متاحة مؤقتًا. حاول مجددًا بعد قليل."
              : "Password recovery is temporarily unavailable. Try again shortly.",
          );
          return;
        }
      }

      setSent(true);
    } catch {
      setErrorMessage(
        arabic
          ? "تعذر الوصول إلى خدمة الاستعادة. تحقق من الاتصال ثم حاول مجددًا."
          : "We could not reach the recovery service. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthRecoveryShell title={title} description={description}>
      {sent ? (
        <div className="space-y-5" role="status" aria-live="polite">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 text-start dark:border-emerald-900/60 dark:bg-emerald-950/25">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-hidden />
              <div>
                <p className="text-sm font-bold text-emerald-950 dark:text-emerald-100">
                  {arabic ? "تحقق من بريدك" : "Check your email"}
                </p>
                <p className="mt-1 text-xs leading-5 text-emerald-900/75 dark:text-emerald-100/75">
                  {genericSuccess}
                </p>
              </div>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full"
            onClick={() => setSent(false)}
          >
            <Mail className="me-2 h-4 w-4" aria-hidden />
            {arabic ? "إرسال إلى بريد آخر" : "Use another email"}
          </Button>

          <Link
            to="/auth"
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold text-[#1769e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
            {arabic ? "العودة لتسجيل الدخول" : "Back to sign in"}
          </Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="recovery-email">{arabic ? "البريد الإلكتروني" : "Email address"}</Label>
            <Input
              id="recovery-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={loading}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby="recovery-email-help recovery-error"
              maxLength={254}
              required
            />
            <p id="recovery-email-help" className="text-[11px] leading-5 text-muted-foreground">
              {arabic
                ? "لن نكشف ما إذا كان هذا البريد مسجلًا حفاظًا على أمان الحسابات."
                : "For account security, we never reveal whether an email is registered."}
            </p>
          </div>

          <div id="recovery-error" className="min-h-5 text-xs" aria-live="polite">
            {errorMessage ? (
              <p role="alert" className="font-semibold text-destructive">
                {errorMessage}
              </p>
            ) : null}
          </div>

          <Button type="submit" className="min-h-11 w-full" disabled={loading}>
            {loading ? (
              <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden />
            ) : (
              <Mail className="me-2 h-4 w-4" aria-hidden />
            )}
            {loading
              ? arabic
                ? "جارٍ الإرسال..."
                : "Sending..."
              : arabic
                ? "إرسال رابط إعادة التعيين"
                : "Send reset link"}
          </Button>

          <Link
            to="/auth"
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold text-[#1769e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
            {arabic ? "العودة لتسجيل الدخول" : "Back to sign in"}
          </Link>
        </form>
      )}
    </AuthRecoveryShell>
  );
}
