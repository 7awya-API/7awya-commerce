import { UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { isSupabaseConfigured, supabase } from "@/integrations/supabase/client";
import { resolveCustomerAvatar, type CustomerAvatarId } from "@/lib/customer-avatars";

export function CustomerAvatar({
  avatarId,
  size = "md",
  className = "",
}: {
  avatarId?: CustomerAvatarId | null;
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
}) {
  const [resolvedId, setResolvedId] = useState<CustomerAvatarId | null>(avatarId ?? null);

  useEffect(() => {
    if (avatarId !== undefined) {
      setResolvedId(avatarId);
      return;
    }

    if (!isSupabaseConfigured()) {
      setResolvedId(null);
      return;
    }

    let active = true;
    let unsubscribe: (() => void) | undefined;

    void supabase.auth
      .getUser()
      .then(({ data }) => {
        if (!active) return;
        const candidate = resolveCustomerAvatar(data.user?.user_metadata?.gt_avatar_id);
        setResolvedId(candidate?.id ?? null);
      })
      .catch(() => {
        if (active) setResolvedId(null);
      });

    try {
      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        const candidate = resolveCustomerAvatar(session?.user.user_metadata?.gt_avatar_id);
        setResolvedId(candidate?.id ?? null);
      });
      unsubscribe = () => data.subscription.unsubscribe();
    } catch {
      setResolvedId(null);
    }

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [avatarId]);

  const avatar = resolveCustomerAvatar(resolvedId);
  const sizing = {
    sm: "h-8 w-8",
    md: "h-10 w-10",
    lg: "h-14 w-14",
    xl: "h-20 w-20",
  }[size];

  return (
    <span
      data-customer-avatar={avatar?.id ?? "default"}
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-[#2b784d]/20 bg-gradient-to-br from-white via-[#eaf1eb] to-[#dce9de] shadow-[0_8px_24px_-14px_rgba(43,120,77,.24)] ${sizing} ${className}`}
    >
      {avatar ? (
        <img
          src={avatar.src}
          alt=""
          width={96}
          height={96}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
        />
      ) : (
        <UserRound className="h-[48%] w-[48%] text-[#2b784d]" aria-hidden />
      )}
    </span>
  );
}
