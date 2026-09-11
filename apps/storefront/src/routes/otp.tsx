import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, KeyRound, Loader2, Mail, RefreshCw, ShieldCheck } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

import { AuthRecoveryShell } from "@/components/auth/auth-recovery-shell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/hooks/use-language";
import { supabase } from "@/integrations/supabase/client";
import { requestEmailSignInOtp } from "@/lib/api/auth.functions";

export const Route = createFileRoute("/otp")({
  head: () => ({
    meta: [
      { title: "Email OTP — GARHY TECH Store" },
      { name: "description", content: "Secure email OTP sign-in for GARHY TECH Store." },
      { name: "robots", content: "noindex,nofollow" },
    ],
  }),
  component: EmailOtpPage,
});

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;
const PENDING_EMAIL_KEY = "gt.auth.email-otp.pending.v1";

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

function validEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) && value.length <= 254;
}

function cleanOtp(value: string): string {
  return value.replace(/\D/g, "").slice(0, OTP_LENGTH);
}

function EmailOtpPage() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const navigate = useNavigate();
  const otpRef = useRef<HTMLInputElement>(null);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [requested, setRequested] = useState(false);
  const [requesting, setRequesting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    try {
      const pending = window.sessionStorage.getItem(PENDING_EMAIL_KEY);
      if (pending && validEmail(pending)) {
        setEmail(pending);
        setRequested(true);
      }
    } catch {
      // Session storage is optional; OTP remains usable without it.
    }
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(() => {
      setCooldown((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldown]);

  useEffect(() => {
    if (requested) otpRef.current?.focus();
  }, [requested]);

  const normalizedEmail = useMemo(() => normalizeEmail(email), [email]);

  const requestOtp = async () => {
    setErrorMessage("");
    if (!validEmail(normalizedEmail)) {
      setErrorMessage(arabic ? "أدخل بريدًا إلكترونيًا صالحًا." : "Enter a valid email address.");
      return;
    }
    if (cooldown > 0 || requesting) return;

    setRequesting(true);
    try {
      const result = await requestEmailSignInOtp({ data: { email: normalizedEmail } });
      if (!result.accepted) {
        setErrorMessage(
          result.reason === "rate_limited"
            ? arabic
              ? "تم إرسال طلبات كثيرة. انتظر قليلًا ثم أعد المحاولة."
              : "Too many requests. Wait a moment, then try again."
            : arabic
              ? "خدمة رمز الدخول غير متاحة مؤقتًا. حاول مجددًا بعد قليل."
              : "Email OTP is temporarily unavailable. Try again shortly.",
        );
        return;
      }

      try {
        window.sessionStorage.setItem(PENDING_EMAIL_KEY, normalizedEmail);
      } catch {
        // Non-fatal: session storage is only a UX convenience.
      }
      setRequested(true);
      setCooldown(result.resendAfterSeconds || RESEND_SECONDS);
      setOtp("");
    } catch {
      setErrorMessage(
        arabic
          ? "تعذر الوصول إلى خدمة رمز الدخول. تحقق من الاتصال ثم حاول مجددًا."
          : "We could not reach the OTP service. Check your connection and try again.",
      );
    } finally {
      setRequesting(false);
    }
  };

  const verifyOtp = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage("");

    if (!validEmail(normalizedEmail) || cleanOtp(otp).length !== OTP_LENGTH) {
      setErrorMessage(arabic ? "أدخل رمز التحقق المكوّن من 6 أرقام." : "Enter the 6-digit verification code.");
      return;
    }

    setVerifying(true);
    try {
      const { data, error } = await supabase.auth.verifyOtp({
        email: normalizedEmail,
        token: cleanOtp(otp),
        type: "email",
      });

      if (error || !data.session) {
        setErrorMessage(
          error?.status === 429 || error?.code === "over_request_rate_limit"
            ? arabic
              ? "محاولات كثيرة. انتظر قليلًا ثم أعد المحاولة."
              : "Too many attempts. Wait a moment, then try again."
            : arabic
              ? "الرمز غير صحيح أو انتهت صلاحيته. اطلب رمزًا جديدًا عند الحاجة."
              : "The code is incorrect or expired. Request a new code if needed.",
        );
        return;
      }

      try {
        window.sessionStorage.removeItem(PENDING_EMAIL_KEY);
      } catch {
        // Non-fatal.
      }
      await navigate({ to: "/account", replace: true });
    } catch {
      setErrorMessage(
        arabic
          ? "تعذر التحقق من الرمز. تحقق من الاتصال ثم حاول مجددًا."
          : "We could not verify the code. Check your connection and try again.",
      );
    } finally {
      setVerifying(false);
    }
  };

  const resetEmail = () => {
    setRequested(false);
    setOtp("");
    setCooldown(0);
    setErrorMessage("");
    try {
      window.sessionStorage.removeItem(PENDING_EMAIL_KEY);
    } catch {
      // Non-fatal.
    }
  };

  return (
    <AuthRecoveryShell
      title={arabic ? "الدخول برمز البريد الإلكتروني" : "Sign in with email OTP"}
      description={
        arabic
          ? "سنرسل رمز تحقق من 6 أرقام إلى بريدك الإلكتروني."
          : "We’ll send a 6-digit verification code to your email."
      }
    >
      {!requested ? (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="otp-email">{arabic ? "البريد الإلكتروني" : "Email address"}</Label>
            <Input
              id="otp-email"
              name="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={requesting}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby="otp-email-help otp-error"
              maxLength={254}
              required
            />
            <p id="otp-email-help" className="text-[11px] leading-5 text-muted-foreground">
              {arabic
                ? "لن نكشف ما إذا كان البريد مسجلًا. إنشاء الحساب يتم من مسار التسجيل فقط."
                : "We never reveal whether an email is registered. Account creation stays in the sign-up flow."}
            </p>
          </div>

          <div id="otp-error" className="min-h-5 text-xs" aria-live="polite">
            {errorMessage ? <p role="alert" className="font-semibold text-destructive">{errorMessage}</p> : null}
          </div>

          <Button type="button" className="min-h-11 w-full" disabled={requesting} onClick={() => void requestOtp()}>
            {requesting ? <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden /> : <Mail className="me-2 h-4 w-4" aria-hidden />}
            {requesting
              ? arabic
                ? "جارٍ إرسال الرمز..."
                : "Sending code..."
              : arabic
                ? "إرسال رمز الدخول"
                : "Send sign-in code"}
          </Button>

          <Link
            to="/auth"
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl text-sm font-bold text-[#1769e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
          >
            <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden />
            {arabic ? "الدخول بكلمة المرور" : "Sign in with password"}
          </Link>
        </div>
      ) : (
        <form onSubmit={verifyOtp} className="space-y-4" noValidate>
          <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-4 dark:border-blue-900/60 dark:bg-blue-950/25">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1769e0]" aria-hidden />
              <div className="min-w-0">
                <p className="text-sm font-bold">{arabic ? "تحقق من بريدك" : "Check your email"}</p>
                <p className="mt-1 break-all text-xs text-muted-foreground" dir="ltr">{normalizedEmail}</p>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email-otp">{arabic ? "رمز التحقق" : "Verification code"}</Label>
            <Input
              ref={otpRef}
              id="email-otp"
              name="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              enterKeyHint="done"
              pattern="[0-9]*"
              value={otp}
              onChange={(event) => setOtp(cleanOtp(event.target.value))}
              onPaste={(event) => {
                const pasted = cleanOtp(event.clipboardData.getData("text"));
                if (pasted) {
                  event.preventDefault();
                  setOtp(pasted);
                }
              }}
              disabled={verifying}
              aria-invalid={Boolean(errorMessage)}
              aria-describedby="otp-code-help otp-error"
              className="h-14 text-center text-xl font-black tracking-[0.35em]"
              maxLength={OTP_LENGTH}
              required
              dir="ltr"
            />
            <p id="otp-code-help" className="text-[11px] leading-5 text-muted-foreground">
              {arabic ? "يمكنك لصق الرمز مباشرة، ويدعم الحقل الملء التلقائي على الأجهزة المتوافقة." : "You can paste the code directly; compatible devices can autofill one-time codes."}
            </p>
          </div>

          <div id="otp-error" className="min-h-5 text-xs" aria-live="polite">
            {errorMessage ? <p role="alert" className="font-semibold text-destructive">{errorMessage}</p> : null}
          </div>

          <Button type="submit" className="min-h-11 w-full" disabled={verifying || cleanOtp(otp).length !== OTP_LENGTH}>
            {verifying ? <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden /> : <KeyRound className="me-2 h-4 w-4" aria-hidden />}
            {verifying
              ? arabic
                ? "جارٍ التحقق..."
                : "Verifying..."
              : arabic
                ? "تأكيد وتسجيل الدخول"
                : "Verify and sign in"}
          </Button>

          <Button
            type="button"
            variant="outline"
            className="min-h-11 w-full"
            disabled={requesting || cooldown > 0}
            onClick={() => void requestOtp()}
          >
            {requesting ? <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden /> : <RefreshCw className="me-2 h-4 w-4" aria-hidden />}
            {cooldown > 0
              ? arabic
                ? `إعادة الإرسال بعد ${cooldown}ث`
                : `Resend in ${cooldown}s`
              : arabic
                ? "إعادة إرسال الرمز"
                : "Resend code"}
          </Button>

          <button
            type="button"
            onClick={resetEmail}
            className="flex min-h-11 w-full items-center justify-center rounded-xl text-sm font-bold text-[#1769e0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30"
          >
            {arabic ? "استخدام بريد إلكتروني آخر" : "Use another email"}
          </button>
        </form>
      )}
    </AuthRecoveryShell>
  );
}
