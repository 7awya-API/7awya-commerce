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
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
    if (avatarId !== undefined) {
      setResolvedId(avatarId);
      return;
    }

    let active = true;
    let unsubscribe: (() => void) | undefined;

    try {
      if (!isSupabaseConfigured()) {
        setResolvedId(null);
        return;
      }

      const { data } = supabase.auth.onAuthStateChange((_event, session) => {
        if (!active) return;
        setResolvedId(
          resolveCustomerAvatar(session?.user.user_metadata?.gt_avatar_id)?.id ?? null,
        );
        setImageFailed(false);
      });
      unsubscribe = () => data.subscription.unsubscribe();

      void supabase.auth
        .getUser()
        .then(({ data: userData }) => {
          if (!active) return;
          setResolvedId(
            resolveCustomerAvatar(userData.user?.user_metadata?.gt_avatar_id)?.id ?? null,
          );
        })
        .catch(() => {
          if (active) setResolvedId(null);
        });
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
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full border border-blue-200/70 bg-slate-100 shadow-[0_8px_24px_-14px_rgba(23,105,224,.55)] ${sizing} ${className}`}
    >
      {avatar && !imageFailed ? (
        <img
          data-customer-avatar-image
          src={avatar.src}
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          width={160}
          height={160}
          onError={() => setImageFailed(true)}
          className="absolute h-[200%] w-[300%] max-w-none object-fill"
          style={{
            transform: `translate(-${(avatar.spriteIndex % 3) * 33.333333}%, -${Math.floor(avatar.spriteIndex / 3) * 50}%)`,
          }}
        />
      ) : (
        <UserRound className="h-[48%] w-[48%] text-[#1769e0]" aria-hidden />
      )}
    </span>
  );
}
