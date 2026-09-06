"use client";
import { useEffect, useRef } from "react";
import { useCart } from "@/contexts/commerce-context";

/**
 * Renders a brief native Web Animations API arc from the Add button to the
 * cart target. This keeps a purely decorative effect out of the critical
 * JavaScript dependency graph and skips it for reduced-motion users.
 */
export function FlyToCart() {
  const { flyOrigin, flyNonce } = useCart();
  const layerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!flyOrigin || flyNonce === 0) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const layer = layerRef.current;
    const target = document.getElementById("cart-target");
    if (!layer || !target) return;

    const targetRect = target.getBoundingClientRect();
    const fromX = flyOrigin.left + flyOrigin.width / 2 - 16;
    const fromY = flyOrigin.top + flyOrigin.height / 2 - 16;
    const toX = targetRect.left + targetRect.width / 2 - 16;
    const toY = targetRect.top + targetRect.height / 2 - 16;
    const midX = (fromX + toX) / 2;
    const midY = Math.min(fromY, toY) - 140;

    const particle = document.createElement("span");
    particle.className =
      "absolute left-0 top-0 h-8 w-8 rounded-full bg-conversion shadow-elevated ring-2 ring-background";
    particle.setAttribute("aria-hidden", "true");
    layer.appendChild(particle);

    const animation = particle.animate(
      [
        { transform: `translate3d(${fromX}px, ${fromY}px, 0) scale(1)`, opacity: 1 },
        {
          transform: `translate3d(${midX}px, ${midY}px, 0) scale(.9)`,
          opacity: 1,
          offset: 0.6,
        },
        { transform: `translate3d(${toX}px, ${toY}px, 0) scale(.4)`, opacity: 0.2 },
      ],
      {
        duration: 420,
        easing: "cubic-bezier(0.22, 1, 0.36, 1)",
        fill: "forwards",
      },
    );

    void animation.finished.catch(() => undefined).finally(() => particle.remove());

    return () => {
      animation.cancel();
      particle.remove();
    };
  }, [flyNonce, flyOrigin]);

  return <div ref={layerRef} className="pointer-events-none fixed inset-0 z-[100]" aria-hidden />;
}
