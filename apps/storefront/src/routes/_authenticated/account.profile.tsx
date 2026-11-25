import { createFileRoute } from "@tanstack/react-router";
import { Check, LoaderCircle, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { pageTitle } from "@/lib/brand";
import { CustomerAvatar } from "@/components/common/customer-avatar";
import { PageHeader } from "@/components/common/page-header";
import { FadeIn } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useLanguage } from "@/hooks/use-language";
import { supabase } from "@/integrations/supabase/client";
import {
  CUSTOMER_AVATARS,
  resolveCustomerAvatar,
  type CustomerAvatarId,
} from "@/lib/customer-avatars";

export const Route = createFileRoute("/_authenticated/account/profile")({
  head: () => ({ meta: [{ title: pageTitle("Profile") }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { t, lang } = useLanguage();
  const arabic = lang === "ar";
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");
  const [avatarId, setAvatarId] = useState<CustomerAvatarId | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      const user = data.user;
      setEmail(user?.email ?? "");
      setPhone(user?.phone ?? "");
      setName(
        typeof user?.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "",
      );
      setAvatarId(resolveCustomerAvatar(user?.user_metadata?.gt_avatar_id)?.id ?? null);
    });
    return () => {
      active = false;
    };
  }, []);

  const persistProfile = async (nextAvatar: CustomerAvatarId | null = avatarId) => {
    setSaving(true);
    setMessage(null);
    const { error } = await supabase.auth.updateUser({
      data: {
        full_name: name.trim(),
        gt_avatar_id: nextAvatar,
      },
    });
    setSaving(false);
    setMessage(
      error
        ? arabic
          ? "تعذر حفظ التغييرات. حاول مرة أخرى."
          : "Could not save the changes. Please try again."
        : arabic
          ? "تم حفظ ملفك الشخصي."
          : "Your profile has been saved.",
    );
    return !error;
  };

  const chooseAvatar = async (next: CustomerAvatarId) => {
    const previous = avatarId;
    setAvatarId(next);
    const ok = await persistProfile(next);
    if (!ok) setAvatarId(previous);
  };

  return (
    <div>
      <PageHeader eyebrow={t("account.title")} title={t("account.profile")} />
      <FadeIn>
        <div className="max-w-3xl space-y-7 rounded-3xl border border-hairline bg-surface-elevated p-5 shadow-soft sm:p-8">
          <section
            className="overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-br from-[#07162d] via-[#102f56] to-[#174d87] p-5 text-white"
            aria-labelledby="avatar-picker-title"
          >
            <div className="flex items-center gap-4">
              <CustomerAvatar avatarId={avatarId} size="xl" className="ring-4 ring-white/10" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-blue-100">
                  <Sparkles className="h-4 w-4" aria-hidden />
                  <span className="text-[10px] font-black uppercase tracking-[0.14em]">
                    Hawiya Store ID
                  </span>
                </div>
                <h2 id="avatar-picker-title" className="mt-1 text-lg font-black">
                  {arabic ? "اختر صورتك الشخصية" : "Choose your profile image"}
                </h2>
                <p className="mt-1 text-[11px] leading-5 text-blue-100/85">
                  {arabic
                    ? "صور ثابتة وآمنة من حاوية ستور. لا نحتاج إلى رفع ملفات شخصية من جهازك."
                    : "Curated Hawiya Store avatars with no personal image uploads required."}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-6" data-customer-avatar-picker>
              {CUSTOMER_AVATARS.map((avatar) => {
                const selected = avatar.id === avatarId;
                return (
                  <button
                    key={avatar.id}
                    type="button"
                    onClick={() => void chooseAvatar(avatar.id)}
                    disabled={saving}
                    aria-pressed={selected}
                    aria-label={arabic ? avatar.labelAr : avatar.labelEn}
                    data-avatar-option={avatar.id}
                    className={`relative grid min-h-20 place-items-center rounded-2xl border p-2 transition-[transform,border-color,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/60 ${
                      selected
                        ? "border-white/80 bg-white/16"
                        : "border-white/10 bg-white/6 hover:-translate-y-0.5 hover:border-white/35 hover:bg-white/10"
                    }`}
                  >
                    <CustomerAvatar avatarId={avatar.id} size="lg" />
                    <span className="mt-1 max-w-full truncate text-[9px] font-bold text-white/90">
                      {arabic ? avatar.labelAr : avatar.labelEn}
                    </span>
                    {selected ? (
                      <span className="absolute end-1.5 top-1.5 grid h-5 w-5 place-items-center rounded-full bg-[#1769e0] text-white shadow">
                        <Check className="h-3 w-3" aria-hidden />
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>

          <div className="space-y-2">
            <Label htmlFor="p-name">{t("auth.name")}</Label>
            <Input
              id="p-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder={t("auth.name")}
              autoComplete="name"
            />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="p-email">{t("auth.email")}</Label>
              <Input id="p-email" type="email" value={email} readOnly autoComplete="email" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-phone">{t("auth.phone")}</Label>
              <Input id="p-phone" type="tel" value={phone} readOnly autoComplete="tel" />
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 border-t border-hairline pt-5">
            <Button onClick={() => void persistProfile()} disabled={saving}>
              {saving ? <LoaderCircle className="me-2 h-4 w-4 animate-spin" aria-hidden /> : null}
              {t("common.save")}
            </Button>
            {message ? (
              <p className="text-xs font-semibold text-muted-foreground" role="status">
                {message}
              </p>
            ) : null}
          </div>
        </div>
      </FadeIn>
    </div>
  );
}
