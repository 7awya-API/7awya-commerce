import { Link } from "@tanstack/react-router";
import { LockKeyhole, MessageCircle, Move, Search, ShoppingBag, UserRound, X } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";

import { useLanguage } from "@/hooks/use-language";

const OMAN_WHATSAPP = "96872805156";
const SUPPORT_MESSAGE =
  "مرحبًا GARHY TECH، أريد المساعدة في منتج أو طلب أو خدمة متاحة في GT Marketplace.";
const POSITION_STORAGE_KEY = "gt.hana.position.v1";
const HOLD_TO_DRAG_MS = 380;
const EDGE_PADDING = 8;

type Point = { x: number; y: number };
type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  originX: number;
  originY: number;
  latestX: number;
  latestY: number;
  width: number;
  height: number;
  activated: boolean;
  cancelled: boolean;
  timer: number | null;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), Math.max(min, max));
}

function clampPoint(point: Point, width: number, height: number): Point {
  if (typeof window === "undefined") return point;
  return {
    x: clamp(point.x, EDGE_PADDING, window.innerWidth - width - EDGE_PADDING),
    y: clamp(point.y, EDGE_PADDING, window.innerHeight - height - EDGE_PADDING),
  };
}

function readSavedPoint(): Point | null {
  try {
    const raw = window.localStorage.getItem(POSITION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Point>;
    if (typeof parsed.x !== "number" || typeof parsed.y !== "number") return null;
    return { x: parsed.x, y: parsed.y };
  } catch {
    return null;
  }
}

export function GTBotFloat() {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [position, setPosition] = useState<Point | null>(null);
  const [dialogPosition, setDialogPosition] = useState<Point | null>(null);
  const [dragging, setDragging] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);
  const arabic = locale.startsWith("ar");
  const whatsappHref = `https://wa.me/${OMAN_WHATSAPP}?text=${encodeURIComponent(SUPPORT_MESSAGE)}`;

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const button = buttonRef.current;
      const saved = readSavedPoint();
      if (!button || !saved) return;
      const rect = button.getBoundingClientRect();
      setPosition(clampPoint(saved, rect.width, rect.height));
    });
    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    const onResize = () => {
      const button = buttonRef.current;
      if (!button) return;
      const rect = button.getBoundingClientRect();
      setPosition((current) =>
        current ? clampPoint(current, rect.width, rect.height) : current,
      );
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (!open) {
      setDialogPosition(null);
      return;
    }

    const placeDialog = () => {
      const button = buttonRef.current;
      const dialog = dialogRef.current;
      if (!button || !dialog) return;

      const buttonRect = button.getBoundingClientRect();
      const dialogRect = dialog.getBoundingClientRect();
      const margin = 12;
      const gap = 10;
      const maxLeft = window.innerWidth - dialogRect.width - margin;
      const maxTop = window.innerHeight - dialogRect.height - margin;
      let left = buttonRect.right - dialogRect.width;
      let top = buttonRect.top - dialogRect.height - gap;

      if (top < margin) top = buttonRect.bottom + gap;
      left = clamp(left, margin, maxLeft);
      top = clamp(top, margin, maxTop);
      setDialogPosition({ x: left, y: top });
    };

    const frame = window.requestAnimationFrame(placeDialog);
    window.addEventListener("resize", placeDialog);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", placeDialog);
    };
  }, [open, position]);

  useEffect(() => {
    if (!open) return;

    let active = true;
    let unsubscribe: (() => void) | undefined;
    setAuthReady(false);

    void import("@/integrations/supabase/client")
      .then(({ isSupabaseConfigured, supabase }) => {
        if (!active) return;
        if (!isSupabaseConfigured()) {
          setAuthenticated(false);
          setAuthReady(true);
          return;
        }

        void supabase.auth
          .getSession()
          .then(({ data }) => {
            if (!active) return;
            setAuthenticated(Boolean(data.session));
            setAuthReady(true);
          })
          .catch(() => {
            if (!active) return;
            setAuthenticated(false);
            setAuthReady(true);
          });

        const { data } = supabase.auth.onAuthStateChange((_event, session) => {
          if (!active) return;
          setAuthenticated(Boolean(session));
          setAuthReady(true);
        });
        unsubscribe = () => data.subscription.unsubscribe();
      })
      .catch(() => {
        if (!active) return;
        setAuthenticated(false);
        setAuthReady(true);
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  const beginDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (event.button !== 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const pointerId = event.pointerId;

    try {
      event.currentTarget.setPointerCapture(pointerId);
    } catch {
      // Synthetic test events and older browsers may not expose active pointer capture.
    }

    const timer = window.setTimeout(() => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== pointerId || drag.cancelled) return;
      drag.activated = true;
      suppressClickRef.current = true;
      setOpen(false);
      setDragging(true);
      setPosition({ x: drag.latestX, y: drag.latestY });
    }, HOLD_TO_DRAG_MS);

    dragRef.current = {
      pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originX: rect.left,
      originY: rect.top,
      latestX: rect.left,
      latestY: rect.top,
      width: rect.width,
      height: rect.height,
      activated: false,
      cancelled: false,
      timer,
    };
  };

  const moveDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    const deltaX = event.clientX - drag.startX;
    const deltaY = event.clientY - drag.startY;

    if (!drag.activated) {
      if (Math.hypot(deltaX, deltaY) > 10) {
        if (drag.timer !== null) window.clearTimeout(drag.timer);
        drag.timer = null;
        drag.cancelled = true;
        suppressClickRef.current = true;
      }
      return;
    }

    event.preventDefault();
    const next = clampPoint(
      { x: drag.originX + deltaX, y: drag.originY + deltaY },
      drag.width,
      drag.height,
    );
    drag.latestX = next.x;
    drag.latestY = next.y;
    setPosition(next);
  };

  const finishDrag = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;

    if (drag.timer !== null) window.clearTimeout(drag.timer);

    if (drag.activated) {
      const finalPoint = clampPoint(
        { x: drag.latestX, y: drag.latestY },
        drag.width,
        drag.height,
      );
      setPosition(finalPoint);
      try {
        window.localStorage.setItem(POSITION_STORAGE_KEY, JSON.stringify(finalPoint));
      } catch {
        // Position persistence is a progressive enhancement only.
      }
      suppressClickRef.current = true;
    }

    if (drag.cancelled) suppressClickRef.current = true;
    setDragging(false);
    dragRef.current = null;

    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      // No-op when capture was not established.
    }

    if (suppressClickRef.current) {
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 120);
    }
  };

  const handleTriggerClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (suppressClickRef.current) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    setOpen((value) => !value);
  };

  const wrapperClass = position
    ? "fixed z-[60]"
    : "fixed bottom-[calc(env(safe-area-inset-bottom)+78px)] end-3 z-[60] sm:bottom-6 sm:end-6";

  return (
    <div
      data-gt-bot-float
      data-gt-bot-dragging={dragging ? "true" : "false"}
      className={wrapperClass}
      style={position ? { left: position.x, top: position.y } : undefined}
    >
      {open ? (
        <section
          ref={dialogRef}
          id="gt-bot-storefront-dialog"
          role="dialog"
          aria-modal="false"
          aria-label="GT BOT"
          className="fixed z-[70] w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-neutral-200 bg-white text-neutral-950 shadow-[0_24px_70px_-24px_rgba(0,0,0,.35)]"
          style={
            dialogPosition
              ? { left: dialogPosition.x, top: dialogPosition.y }
              : { left: 12, top: 12, visibility: "hidden" }
          }
        >
          <header className="flex items-center justify-between gap-3 border-b border-neutral-100 px-3.5 py-3">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-pink-200 bg-pink-50">
                <img
                  src="/assets/hana-ai.webp"
                  alt="Hana AI"
                  width={512}
                  height={512}
                  className="h-full w-full object-contain"
                  loading="eager"
                  decoding="async"
                />
              </span>
              <div className="min-w-0">
                <strong className="block text-sm font-black">Hana AI</strong>
                <span className="block truncate text-[10px] font-semibold text-neutral-500">
                  {arabic ? "مساعدتك الذكية من GARHY TECH" : "GARHY TECH smart assistant"}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={arabic ? "إغلاق GT BOT" : "Close GT BOT"}
              className="grid h-8 w-8 place-items-center rounded-full bg-neutral-100 text-neutral-600 transition-transform active:scale-90"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </header>

          <div className="space-y-3 p-3.5" dir={arabic ? "rtl" : "ltr"}>
            <div className="rounded-xl bg-blue-50 p-3">
              <div className="flex items-start gap-2.5">
                <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0 text-[#1769e0]" aria-hidden />
                <div>
                  <p className="text-[12px] font-black">
                    {!authReady
                      ? arabic
                        ? "جاري التحقق من الحساب"
                        : "Checking account"
                      : authenticated
                        ? arabic
                          ? "جاهزة لمساعدتك داخل المتجر"
                          : "Ready to help inside the store"
                        : arabic
                          ? "الدردشة الذكية للأعضاء"
                          : "Smart chat is for members"}
                  </p>
                  <p className="mt-1 text-[10px] leading-5 text-neutral-600">
                    {authenticated
                      ? arabic
                        ? "نطاق المساعدة يقتصر على المنتجات والأسعار والتوفر والسلة والطلبات والحساب وسياسات المتجر."
                        : "Help is limited to products, prices, availability, cart, orders, account and store policies."
                      : arabic
                        ? "يمكنك استخدام التواصل السريع الآن، أو تسجيل الدخول لاستخدام GT BOT دون استهلاك أي رصيد للزائر."
                        : "Use quick contact now, or sign in to use GT BOT. Guests consume no AI credits."}
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              <Link
                to="/search"
                className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-neutral-50 px-1 text-center text-[9px] font-bold transition-[transform,background-color] hover:bg-blue-50 active:scale-95"
              >
                <Search className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {arabic ? "البحث" : "Search"}
              </Link>
              <Link
                to="/cart"
                className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-neutral-50 px-1 text-center text-[9px] font-bold transition-[transform,background-color] hover:bg-blue-50 active:scale-95"
              >
                <ShoppingBag className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {arabic ? "السلة" : "Cart"}
              </Link>
              <Link
                to="/account"
                className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-neutral-50 px-1 text-center text-[9px] font-bold transition-[transform,background-color] hover:bg-blue-50 active:scale-95"
              >
                <UserRound className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {arabic ? "حسابي" : "Account"}
              </Link>
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                data-gt-bot-whatsapp
                className="flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl bg-[#e9fbef] px-1 text-center text-[9px] font-bold text-[#107c41] transition-transform active:scale-95"
              >
                <MessageCircle className="h-4 w-4" aria-hidden />
                {arabic ? "تواصل سريع" : "Quick contact"}
              </a>
            </div>

            {authReady && !authenticated ? (
              <Link
                to="/auth"
                onClick={() => setOpen(false)}
                className="flex min-h-10 w-full items-center justify-center rounded-lg bg-[#1769e0] px-4 text-[11px] font-black text-white transition-transform active:scale-[.985]"
              >
                {arabic ? "تسجيل الدخول / إنشاء حساب" : "Sign in / Create account"}
              </Link>
            ) : null}
          </div>
        </section>
      ) : null}

      <span id="gt-bot-drag-instructions" className="sr-only">
        {arabic
          ? "اضغط مطولًا ثم اسحب لتحريك زر Hana AI إلى أي مكان داخل الشاشة."
          : "Press and hold, then drag to move the Hana AI button anywhere on screen."}
      </span>

      <button
        ref={buttonRef}
        type="button"
        aria-controls="gt-bot-storefront-dialog"
        aria-expanded={open}
        aria-describedby="gt-bot-drag-instructions"
        aria-label={arabic ? "فتح GT BOT" : "Open GT BOT"}
        onClick={handleTriggerClick}
        onPointerDown={beginDrag}
        onPointerMove={moveDrag}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        onContextMenu={(event) => event.preventDefault()}
        className={`relative flex h-12 touch-none select-none items-center gap-2 rounded-full border bg-white px-1.5 pe-3 text-neutral-950 shadow-[0_10px_28px_-14px_rgba(0,0,0,.45)] transition-[transform,box-shadow,border-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1769e0]/30 ${
          dragging
            ? "cursor-grabbing scale-[1.045] border-[#1769e0]/45 shadow-[0_18px_42px_-16px_rgba(23,105,224,.55)]"
            : "cursor-grab border-neutral-200 hover:-translate-y-0.5 hover:border-[#1769e0]/25 hover:shadow-[0_14px_34px_-16px_rgba(0,0,0,.5)] active:scale-[.98]"
        }`}
      >
        <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-pink-200 bg-pink-50">
          <img
            src="/assets/hana-ai.webp"
            alt=""
            width={512}
            height={512}
            className="h-full w-full object-contain"
            loading="eager"
            decoding="async"
          />
        </span>
        <span className="text-start leading-tight">
          <strong className="block text-[10px] font-black">Hana AI</strong>
          <span className="block text-[8px] font-semibold text-neutral-500">
            {dragging ? (arabic ? "حرّكني" : "Move me") : arabic ? "اسأل Hana" : "Ask Hana"}
          </span>
        </span>
        <span
          aria-hidden
          className={`absolute -start-1 -top-1 grid h-5 w-5 place-items-center rounded-full border bg-white shadow-sm transition-[transform,color,border-color] ${
            dragging
              ? "scale-110 border-[#1769e0]/40 text-[#1769e0]"
              : "border-neutral-200 text-neutral-400"
          }`}
        >
          <Move className="h-2.5 w-2.5" />
        </span>
      </button>
    </div>
  );
}
