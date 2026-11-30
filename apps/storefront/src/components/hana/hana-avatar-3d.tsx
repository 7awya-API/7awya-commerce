import { useEffect, useRef } from "react";

import { HanaBadge, type HanaFaceState } from "@/components/hana/hana-face";
import "./hana-avatar-3d-element";

export type HanaAvatarState = "idle" | "think" | "listen" | "speak";

/**
 * Progressive 3D HANA avatar. The approved 2D face remains visible until WebGL
 * successfully initializes; unsupported devices and reduced-motion users keep
 * a reliable, lightweight fallback.
 */
export function HanaAvatar3D({
  size = 96,
  state = "idle",
  className = "",
  title = "HΛNΛ AI live 3D assistant",
  joy = false,
}: {
  size?: number;
  state?: HanaAvatarState;
  className?: string;
  title?: string;
  joy?: boolean;
}) {
  const mountRef = useRef<HTMLSpanElement | null>(null);
  const avatarRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const avatar = document.createElement("hana-avatar-3d");
    avatar.setAttribute("state", state);
    avatar.setAttribute("aria-hidden", "true");
    mount.appendChild(avatar);
    avatarRef.current = avatar;
    return () => {
      avatar.remove();
      avatarRef.current = null;
    };
  }, []);

  useEffect(() => {
    avatarRef.current?.setAttribute("state", state);
  }, [state]);

  const fallbackState: HanaFaceState =
    state === "think" ? "think" : state === "listen" ? "look" : "idle";

  return (
    <span
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={title}
      data-hana-avatar-3d
    >
      <span className="pointer-events-none absolute inset-0 grid place-items-center">
        <HanaBadge size={Math.round(size * 0.84)} state={fallbackState} joy={joy} />
      </span>
      <span ref={mountRef} className="absolute inset-0 z-10 block" aria-hidden="true" />
    </span>
  );
}
