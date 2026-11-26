import {
  createElement,
  forwardRef,
  Fragment,
  type ComponentType,
  type ElementType,
  type ForwardedRef,
  type ReactNode,
} from "react";

const MOTION_ONLY_PROPS = new Set([
  "initial",
  "animate",
  "exit",
  "transition",
  "variants",
  "whileHover",
  "whileTap",
  "whileFocus",
  "whileInView",
  "whileDrag",
  "viewport",
  "layout",
  "layoutId",
  "layoutDependency",
  "drag",
  "dragConstraints",
  "dragElastic",
  "dragMomentum",
  "dragPropagation",
  "onDrag",
  "onDragStart",
  "onDragEnd",
  "onAnimationStart",
  "onAnimationComplete",
  "onUpdate",
  "custom",
  "transformTemplate",
  "onViewportEnter",
  "onViewportLeave",
  "style",
]);

type StaticMotionProps = Record<string, unknown> & {
  children?: ReactNode;
};

const componentCache = new Map<string, ComponentType<StaticMotionProps>>();

function staticMotionElement(tag: string): ComponentType<StaticMotionProps> {
  const cached = componentCache.get(tag);
  if (cached) return cached;

  const Component = forwardRef<HTMLElement, StaticMotionProps>(function StaticMotionComponent(
    props,
    ref: ForwardedRef<HTMLElement>,
  ) {
    const safeProps = Object.fromEntries(
      Object.entries(props).filter(([key]) => !MOTION_ONLY_PROPS.has(key)),
    );
    return createElement(tag as ElementType, { ...safeProps, ref });
  });

  Component.displayName = `StaticMotion(${tag})`;
  componentCache.set(tag, Component);
  return Component;
}

/**
 * Static compatibility layer for legacy Framer Motion call sites.
 * It preserves semantic HTML, props, handlers and children while dropping
 * animation-only props so the storefront remains motion-free.
 */
export const motion = new Proxy({} as Record<string, ComponentType<StaticMotionProps>>, {
  get(_target, property) {
    if (typeof property !== "string") return undefined;
    return staticMotionElement(property);
  },
});

export function AnimatePresence({ children }: { children?: ReactNode }) {
  return createElement(Fragment, null, children);
}

export function useReducedMotion(): true {
  return true;
}

export function useInView(): false {
  return false;
}
