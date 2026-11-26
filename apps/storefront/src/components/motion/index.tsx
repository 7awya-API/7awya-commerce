"use client";

import { createElement, type HTMLAttributes, type ReactNode } from "react";

type StaticSection = "div" | "section" | "h1" | "h2" | "p";

export function FadeIn({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
  as?: StaticSection;
}) {
  return createElement(as, { className }, children);
}

export function Stagger({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function StaggerItem({
  children,
  className,
  ...rest
}: HTMLAttributes<HTMLDivElement> & { children?: ReactNode }) {
  return (
    <div className={className} {...rest}>
      {children}
    </div>
  );
}

export function HoverLift({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

/** Values render immediately; no spring, viewport observer or counter animation. */
export function AnimatedCounter({
  value,
  format = (number) => Math.round(number).toLocaleString(),
  className,
  prefix,
  suffix,
}: {
  value: number;
  duration?: number;
  format?: (number: number) => string;
  className?: string;
  prefix?: string;
  suffix?: string;
}) {
  return (
    <span className={className}>
      {prefix}
      {format(value)}
      {suffix}
    </span>
  );
}

/** Retains the legacy API while the media slot remains image-free by default. */
export function ProgressiveImage({
  alt,
  className,
  aspect = "aspect-square",
}: {
  src: string;
  alt: string;
  className?: string;
  aspect?: string;
}) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={`relative overflow-hidden bg-surface ${aspect} ${className ?? ""}`}
    />
  );
}
