import { Link } from "@tanstack/react-router";
import { FormEvent, useEffect, useRef, useState } from "react";
import { Send, Trash2 } from "lucide-react";

import { askHanaStore, askHanaStoreGuest } from "@/lib/api/hana-store.functions";

type ProductResult = {
  slug: string;
  title_ar: string;
  title_en: string;
  image_url: string;
  price: number;
};
type Message = {
  role: "user" | "assistant";
  content: string;
  products?: ProductResult[];
  currency?: string;
};

/** Guests receive public catalog retrieval; members use the authenticated chat. */
export function HanaConversation({
  arabic,
  authenticated,
  onActivity = () => {},
  expanded = false,
  inputId = "hana-panel-input",
  suggestions,
}: {
  arabic: boolean;
  authenticated: boolean;
  onActivity?: (activity: "thinking" | "idle" | "error") => void;
  expanded?: boolean;
  inputId?: string;
  suggestions?: string[];
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const busy = useRef(false);
  const input = useRef<HTMLInputElement>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const lastRequest = useRef("");
  const requestRef = useRef<AbortController | null>(null);
  useEffect(() => {
    return () => {
      requestRef.current?.abort();
      requestRef.current = null;
    };
  }, []);
  useEffect(() => {
    scroller.current?.scrollTo({
      top: scroller.current.scrollHeight,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [messages, pending, error]);

  async function send(value: string) {
    const clean = value.trim().slice(0, 4000);
    if (!clean || busy.current) return;
    // Keep keyboard focus on a reachable field while the response is pending,
    // including requests started by a suggestion, retry or send button.
    input.current?.focus();
    busy.current = true;
    const controller = new AbortController();
    requestRef.current = controller;
    const next: Message[] = [...messages, { role: "user", content: clean }];
    lastRequest.current = clean;
    setMessages(next);
    setDraft("");
    setError(false);
    setPending(true);
    onActivity("thinking");
    try {
      const request = authenticated ? askHanaStore : askHanaStoreGuest;
      const result = await request({
        signal: controller.signal,
        data: {
          locale: arabic ? "ar" : "en",
          messages: next.slice(-16).map(({ role, content }) => ({ role, content })),
        },
      });
      if (controller.signal.aborted) return;
      // Transport failures can resolve to an empty/malformed payload. Validate
      // before rendering so they produce an announced, retryable error.
      if (
        !result ||
        typeof result.reply !== "string" ||
        !result.reply.trim() ||
        result.reply.length > 16_000 ||
        typeof result.currency !== "string" ||
        !/^[A-Z]{3}$/.test(result.currency) ||
        !Array.isArray(result.products) ||
        result.products.length > 5 ||
        result.products.some(
          (product) =>
            !product ||
            typeof product.slug !== "string" ||
            !product.slug.trim() ||
            typeof product.title_ar !== "string" ||
            typeof product.title_en !== "string" ||
            typeof product.image_url !== "string" ||
            typeof product.price !== "number" ||
            !Number.isFinite(product.price) ||
            product.price < 0,
        )
      )
        throw new Error("Invalid store response.");
      setMessages((current) => [
        ...current,
        {
          role: "assistant",
          content: result.reply,
          products: result.products,
          currency: result.currency,
        },
      ]);
      onActivity("idle");
    } catch {
      if (controller.signal.aborted) return;
      setError(true);
      onActivity("error");
    } finally {
      if (!controller.signal.aborted) {
        requestRef.current = null;
        busy.current = false;
        setPending(false);
      }
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void send(draft);
  }

  return (
    <div className="flex min-h-0 flex-col" dir={arabic ? "rtl" : "ltr"}>
      <div
        ref={scroller}
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        className={`${expanded ? "min-h-[40dvh] max-h-[60dvh]" : "max-h-[min(34dvh,280px)] min-h-32"} space-y-3 overflow-y-auto overscroll-contain p-3`}
      >
        {messages.length === 0 ? (
          <div className="space-y-2 text-center text-xs text-neutral-600">
            <p>
              {arabic
                ? "اسأليني عن منتج أو فئة أو سعر منشور."
                : "Ask about a published product, category or price."}
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {(suggestions ?? [arabic ? "المنتجات المتاحة" : "Available products"]).map(
                (suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() =>
                      void send(
                        suggestions
                          ? suggestion
                          : arabic
                            ? "ما المنتجات المتاحة؟"
                            : "What products are available?",
                      )
                    }
                    className="min-h-11 rounded-xl border border-blue-100 px-3 font-bold text-[#1769e0] focus-visible:outline-2 focus-visible:outline-[#1769e0]"
                  >
                    {suggestion}
                  </button>
                ),
              )}
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={index} className={message.role === "user" ? "text-end" : "text-start"}>
              <p
                className={`inline-block max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-xs leading-6 ${message.role === "user" ? "bg-[#1769e0] text-white" : "bg-neutral-100 text-neutral-800"}`}
              >
                {message.content}
              </p>
              {message.products?.length ? (
                <ul className="mt-2 space-y-2">
                  {message.products.slice(0, 4).map((product) => (
                    <li key={product.slug}>
                      <Link
                        to="/product/$slug"
                        params={{ slug: product.slug }}
                        className="flex min-h-16 items-center gap-2 rounded-xl border border-neutral-200 p-2 text-start focus-visible:outline-2 focus-visible:outline-[#1769e0]"
                      >
                        {product.image_url ? (
                          <img
                            src={product.image_url}
                            alt=""
                            width={48}
                            height={48}
                            loading="lazy"
                            className="h-12 w-12 shrink-0 object-contain"
                          />
                        ) : null}
                        <span className="min-w-0 flex-1">
                          <strong className="block line-clamp-2 text-xs">
                            {arabic ? product.title_ar : product.title_en}
                          </strong>
                          <span className="text-xs text-[#1769e0]">
                            {new Intl.NumberFormat(arabic ? "ar" : "en", {
                              style: "currency",
                              currency: message.currency || "OMR",
                            }).format(product.price)}
                          </span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          ))
        )}
        {pending ? (
          <p className="text-xs text-neutral-600" role="status">
            {arabic ? "HANA تبحث في المتجر…" : "HANA is checking the store…"}
          </p>
        ) : null}
        {error ? (
          <div role="alert" className="rounded-xl bg-red-50 p-2 text-xs text-red-800">
            {arabic ? "تعذر إكمال الطلب الآن." : "Couldn't complete that request."}
            <button
              type="button"
              onClick={() => void send(lastRequest.current)}
              className="ms-2 min-h-11 font-bold underline"
            >
              {arabic ? "إعادة المحاولة" : "Retry"}
            </button>
          </div>
        ) : null}
      </div>
      <form onSubmit={submit} className="flex gap-2 border-t border-neutral-100 p-3">
        <label className="sr-only" htmlFor={inputId}>
          {arabic ? "رسالتك إلى HANA" : "Message HANA"}
        </label>
        <input
          ref={input}
          id={inputId}
          value={draft}
          maxLength={4000}
          readOnly={pending}
          aria-busy={pending}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={arabic ? "اكتب ما تبحث عنه…" : "What are you looking for?"}
          className="min-h-11 min-w-0 flex-1 rounded-xl border border-neutral-200 px-3 text-sm focus-visible:outline-2 focus-visible:outline-[#1769e0]"
        />
        <button
          type="submit"
          disabled={pending || !draft.trim()}
          aria-label={arabic ? "إرسال" : "Send"}
          className="grid h-11 w-11 place-items-center rounded-xl bg-[#1769e0] text-white disabled:opacity-50"
        >
          <Send className="h-4 w-4" aria-hidden />
        </button>
        {messages.length ? (
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              setMessages([]);
              setError(false);
              onActivity("idle");
            }}
            aria-label={arabic ? "مسح المحادثة" : "Clear conversation"}
            className="grid h-11 w-11 place-items-center rounded-xl border border-neutral-200"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </form>
    </div>
  );
}
