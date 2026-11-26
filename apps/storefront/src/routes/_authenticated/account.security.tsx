import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, KeyRound, Smartphone, LoaderCircle, RefreshCw, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FadeIn } from "@/components/motion";
import { useLanguage } from "@/hooks/use-language";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/account/security")({
  head: () => ({ meta: [{ title: "Security — HΛW¥Λ × GΛRH¥ TΞCH" }] }),
  component: SecurityPage,
});

type Factor = { id: string; friendly_name?: string | null; status: string; factor_type: string };

function SecurityPage() {
  const { lang } = useLanguage();
  const arabic = lang === "ar";
  const [factors, setFactors] = useState<Factor[]>([]);
  const [aal, setAal] = useState("aal1");
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [setup, setSetup] = useState<{ id: string; qrCode: string; secret: string } | null>(null);
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");

  const refresh = useCallback(async () => {
    setLoading(true);
    const [factorResult, aalResult] = await Promise.all([
      supabase.auth.mfa.listFactors(),
      supabase.auth.mfa.getAuthenticatorAssuranceLevel(),
    ]);
    if (factorResult.error) {
      setMessage(arabic ? "تعذر قراءة حالة المصادقة متعددة العوامل." : "Could not read multi-factor authentication status.");
    } else {
      setFactors(factorResult.data.totp as Factor[]);
    }
    if (!aalResult.error) setAal(aalResult.data.currentLevel ?? "aal1");
    setLoading(false);
  }, [arabic]);

  useEffect(() => { void refresh(); }, [refresh]);

  const beginEnrollment = async () => {
    setWorking(true);
    setMessage("");
    const { data, error } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "HΛW¥Λ Authenticator",
    });
    setWorking(false);
    if (error || !data?.totp) {
      setMessage(arabic ? "تعذر بدء إعداد تطبيق المصادقة. تحقق من جلسة الدخول وحاول مجددًا." : "Could not start authenticator setup. Check your session and try again.");
      return;
    }
    setSetup({ id: data.id, qrCode: data.totp.qr_code, secret: data.totp.secret });
    setCode("");
  };

  const verifyEnrollment = async () => {
    if (!setup || !/^\d{6}$/.test(code)) {
      setMessage(arabic ? "أدخل الرمز المكوّن من 6 أرقام من تطبيق المصادقة." : "Enter the 6-digit code from your authenticator app.");
      return;
    }
    setWorking(true);
    setMessage("");
    const challenge = await supabase.auth.mfa.challenge({ factorId: setup.id });
    if (challenge.error) {
      setWorking(false);
      setMessage(arabic ? "تعذر إنشاء تحدي التحقق. حاول مرة أخرى." : "Could not create a verification challenge. Try again.");
      return;
    }
    const verified = await supabase.auth.mfa.verify({
      factorId: setup.id,
      challengeId: challenge.data.id,
      code,
    });
    setWorking(false);
    if (verified.error) {
      setMessage(arabic ? "الرمز غير صحيح أو انتهت صلاحيته. حاول مجددًا." : "The code is invalid or expired. Try again.");
      return;
    }
    setSetup(null);
    setCode("");
    setMessage(arabic ? "تم تفعيل تطبيق المصادقة بنجاح." : "Authenticator app enabled successfully.");
    await refresh();
  };

  const removeFactor = async (factorId: string) => {
    const accepted = window.confirm(arabic
      ? "هل تريد إيقاف التحقق بخطوتين لهذا الحساب؟"
      : "Disable two-step verification for this account?");
    if (!accepted) return;
    setWorking(true);
    const { error } = await supabase.auth.mfa.unenroll({ factorId });
    setWorking(false);
    setMessage(error
      ? (arabic ? "تعذر إيقاف عامل المصادقة." : "Could not remove the authenticator factor.")
      : (arabic ? "تم إيقاف تطبيق المصادقة." : "Authenticator factor removed."));
    await refresh();
  };

  const activeTotp = factors.find((factor) => factor.status === "verified");

  return (
    <div className="space-y-6">
      <PageHeader eyebrow={arabic ? "الحساب" : "Account"} title={arabic ? "الأمان" : "Security"} />

      <FadeIn>
        <section className="rounded-2xl border border-hairline bg-card p-5 sm:p-6">
          <div className="flex items-start gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-soft text-brand">
              <ShieldCheck className="h-5 w-5" aria-hidden />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="font-bold">{arabic ? "التحقق بخطوتين عبر تطبيق المصادقة" : "Two-step verification with an authenticator app"}</h2>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                {arabic ? "اربط Google Authenticator أو Microsoft Authenticator أو أي تطبيق متوافق مع TOTP، ثم أكد الرمز لتفعيل الحماية فعليًا." : "Connect Google Authenticator, Microsoft Authenticator, or another TOTP-compatible app, then verify a code to enable protection."}
              </p>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[10px] font-black ${activeTotp ? "bg-emerald-500/10 text-emerald-600" : "bg-amber-500/10 text-amber-600"}`}>
              {loading ? (arabic ? "جارٍ الفحص" : "Checking") : activeTotp ? (arabic ? "مفعّل" : "Enabled") : (arabic ? "غير مفعّل" : "Not enabled")}
            </span>
          </div>

          {setup ? (
            <div className="mt-5 grid gap-4 rounded-xl border border-hairline bg-surface p-4 sm:grid-cols-[180px_1fr]">
              <div className="grid place-items-center rounded-xl bg-white p-3">
                <img data-mfa-qr src={setup.qrCode} alt={arabic ? "رمز QR لإعداد تطبيق المصادقة" : "Authenticator setup QR code"} width={160} height={160} />
              </div>
              <div className="space-y-3">
                <p className="text-sm font-bold">{arabic ? "امسح الرمز بتطبيق المصادقة" : "Scan this code with your authenticator app"}</p>
                <p className="text-xs leading-5 text-muted-foreground">{arabic ? "إذا تعذر المسح، أدخل المفتاح التالي يدويًا داخل التطبيق:" : "If scanning is unavailable, enter this setup key manually:"}</p>
                <code dir="ltr" className="block break-all rounded-lg bg-background p-3 text-xs font-bold">{setup.secret}</code>
                <Input value={code} onChange={(event) => setCode(event.target.value.replace(/\D/g, "").slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" placeholder={arabic ? "رمز التحقق ذو 6 أرقام" : "6-digit verification code"} aria-label={arabic ? "رمز التحقق" : "Verification code"} maxLength={6} />
                <div className="flex flex-wrap gap-2">
                  <Button type="button" disabled={working || code.length !== 6} onClick={() => void verifyEnrollment()}>
                    {working ? <LoaderCircle className="me-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="me-2 h-4 w-4" />}
                    {arabic ? "تأكيد وتفعيل" : "Verify and enable"}
                  </Button>
                  <Button type="button" variant="outline" disabled={working} onClick={() => { setSetup(null); setCode(""); }}>
                    {arabic ? "إلغاء" : "Cancel"}
                  </Button>
                </div>
              </div>
            </div>
          ) : activeTotp ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4">
              <div>
                <p className="text-sm font-bold">{arabic ? "تطبيق المصادقة مرتبط" : "Authenticator connected"}</p>
                <p className="text-xs text-muted-foreground">{activeTotp.friendly_name || "TOTP"} · {aal.toUpperCase()}</p>
              </div>
              <Button type="button" variant="outline" disabled={working} onClick={() => void removeFactor(activeTotp.id)}>
                <Trash2 className="me-2 h-4 w-4" aria-hidden />
                {arabic ? "إيقاف التحقق بخطوتين" : "Disable 2FA"}
              </Button>
            </div>
          ) : (
            <Button className="mt-5" type="button" disabled={loading || working} onClick={() => void beginEnrollment()}>
              {working ? <LoaderCircle className="me-2 h-4 w-4 animate-spin" /> : <Smartphone className="me-2 h-4 w-4" />}
              {arabic ? "إعداد تطبيق المصادقة" : "Set up authenticator app"}
            </Button>
          )}

          {message ? <p className="mt-4 rounded-xl bg-muted p-3 text-xs font-semibold" role="status">{message}</p> : null}
        </section>
      </FadeIn>

      <section className="rounded-2xl border border-hairline bg-card p-5">
        <div className="flex items-center gap-3">
          <KeyRound className="h-5 w-5 text-brand" aria-hidden />
          <div className="min-w-0 flex-1">
            <h2 className="font-bold">{arabic ? "كلمة المرور" : "Password"}</h2>
            <p className="mt-1 text-xs text-muted-foreground">{arabic ? "إعادة تعيين آمنة عبر بريدك الإلكتروني." : "Secure password reset through your email."}</p>
          </div>
          <Link to="/forgot-password" className="inline-flex min-h-10 items-center rounded-xl border border-hairline px-3 text-xs font-bold hover:bg-muted">
            {arabic ? "تغيير" : "Change"}
          </Link>
        </div>
      </section>
    </div>
  );
}
