import { useEffect, useRef, useState } from "react";

import { HanaBadge, type HanaFaceState } from "@/components/hana/hana-face";
import "./hana-avatar-3d-element.js";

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
  staticMode = false,
}: {
  size?: number;
  state?: HanaAvatarState;
  className?: string;
  title?: string;
  joy?: boolean;
  staticMode?: boolean;
}) {
  const mountRef = useRef<HTMLSpanElement | null>(null);
  const avatarRef = useRef<HTMLElement | null>(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;
    const avatar = document.createElement("hana-avatar-3d");
    avatar.setAttribute("state", state);
    if (staticMode) avatar.setAttribute("static", "");
    avatar.setAttribute("aria-hidden", "true");
    const observer = new MutationObserver(() => setWebglReady(avatar.hasAttribute("data-ready")));
    observer.observe(avatar, { attributes: true, attributeFilter: ["data-ready"] });
    setWebglReady(avatar.hasAttribute("data-ready"));
    mount.appendChild(avatar);
    avatarRef.current = avatar;
    return () => {
      observer.disconnect();
      avatar.remove();
      avatarRef.current = null;
    };
  }, [staticMode]);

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
      <span
        className={`pointer-events-none absolute inset-0 grid place-items-center transition-opacity duration-300 ${webglReady ? "opacity-0" : "opacity-100"}`}
      >
        <HanaBadge size={Math.round(size * 0.84)} state={fallbackState} joy={joy} />
      </span>
      <span ref={mountRef} className="absolute inset-0 z-10 block" aria-hidden="true" />
    </span>
  );
}
