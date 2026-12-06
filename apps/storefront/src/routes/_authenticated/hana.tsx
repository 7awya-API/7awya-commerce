import { createFileRoute, Link } from "@tanstack/react-router";
import { LoaderCircle, MessageCircleMore, Send, ShoppingBag, Sparkles } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

import { HanaAvatar3D, type HanaAvatarState } from "@/components/hana/hana-avatar-3d";
import { SiteHeader } from "@/components/layout/site-header";
import { useLanguage } from "@/hooks/use-language";
import { askHanaStore } from "@/lib/api/hana-store.functions";
import { HANA_MARKET, HANA_PRO } from "@/lib/hana-brand";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export const Route = createFileRoute("/_authenticated/hana")({
  head: () => ({
    meta: [
      { title: `${HANA_MARKET.name} — HΛW¥Λ STORE` },
      {
        name: "description",
        content: `${HANA_MARKET.name} is the smart shopping assistant for HΛW¥Λ STORE products, shopping, cart, account, orders and store support.`,
      },
      { name: "robots", content: "noindex,follow" },
    ],
  }),
  component: HanaStorePage,
});

function HanaStorePage() {
  const { lang } = useLanguage();
  const ar = lang === "ar";
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [joy, setJoy] = useState(false);
  const [avatarState, setAvatarState] = useState<HanaAvatarState>("idle");
  const [error, setError] = useState("");
  const sequence = useRef(0);
  const joyTimer = useRef<number | undefined>(undefined);
  const avatarTimer = useRef<number | undefined>(undefined);

  useEffect(
    () => () => {
      window.clearTimeout(joyTimer.current);
      window.clearTimeout(avatarTimer.current);
    },
    [],
  );

  const celebrate = () => {
    window.clearTimeout(joyTimer.current);
    setJoy(false);
    window.requestAnimationFrame(() => setJoy(true));
    joyTimer.current = window.setTimeout(() => setJoy(false), 700);
  };

  const suggestions = useMemo(
    () =>
      ar
        ? [
            "ساعديني أختار منتجًا من المتجر",
            "ما المنتجات المتاحة؟",
            "كيف أتابع طلبي؟",
            "اشرحِي لي خطوات الشراء",
          ]
        : [
            "Help me choose a store product",
            "What products are available?",
            "How do I track my order?",
            "Explain how checkout works",
          ],
    [ar],
  );

  async function submitMessage(value: string) {
    const clean = value.trim();
    if (!clean || sending) return;

    const userMessage: ChatMessage = {
      id: `u-${++sequence.current}`,
      role: "user",
      content: clean,
    };
    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setError("");
    setSending(true);
    setAvatarState("think");
    window.clearTimeout(avatarTimer.current);

    try {
      const response = await askHanaStore({
        data: {
          locale: ar ? "ar" : "en",
          messages: nextMessages.slice(-16).map(({ role, content }) => ({ role, content })),
        },
      });
      setMessages((current) => [
        ...current,
        { id: `a-${++sequence.current}`, role: "assistant", content: response.reply },
      ]);
      setAvatarState("speak");
      avatarTimer.current = window.setTimeout(() => setAvatarState("idle"), 1800);
      celebrate();
    } catch {
      setError(
        ar
          ? `تعذر الوصول إلى ${HANA_MARKET.name} الآن. حاول مرة أخرى بعد قليل.`
          : `${HANA_MARKET.name} is temporarily unavailable. Please try again shortly.`,
      );
    } finally {
      setSending(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitMessage(input);
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[#f6f8fc] text-neutral-950" dir={ar ? "rtl" : "ltr"}>
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-3 pb-24 pt-4 sm:px-6 md:pb-8 md:pt-8">
        <section className="overflow-hidden rounded-[28px] border border-blue-100 bg-white shadow-[0_22px_70px_-35px_rgba(23,105,224,.35)]">
          <header className="border-b border-neutral-100 bg-[radial-gradient(circle_at_top_right,rgba(23,105,224,.12),transparent_42%),linear-gradient(180deg,#fff,#f9fbff)] px-4 py-5 sm:px-6">
            <div className="flex items-center gap-3">
              <HanaAvatar3D
                size={72}
                state={sending ? "think" : avatarState}
                joy={joy}
                className={joy ? "scale-[1.03] transition-transform" : ""}
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-black sm:text-2xl">{HANA_MARKET.name}</h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-black text-[#1769e0]">
                    <Sparkles className="h-3 w-3" aria-hidden />
                    {ar ? "HΛW¥Λ STORE فقط" : "HΛW¥Λ STORE only"}
                  </span>
                </div>
                <p className="mt-1 text-xs font-semibold leading-5 text-neutral-500 sm:text-sm">
                  {ar
                    ? "مساعدتك الذكية للمنتجات والتسوق والسلة والطلبات والحساب ودعم المتجر."
                    : "Your smart assistant for products, shopping, cart, orders, account and store support."}
                </p>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/catalog"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-black shadow-sm"
              >
                <ShoppingBag className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {ar ? "تصفح المنتجات" : "Browse products"}
              </Link>
              <Link
                to="/account/orders"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-neutral-200 bg-white px-3 text-xs font-black shadow-sm"
              >
                <MessageCircleMore className="h-4 w-4 text-[#1769e0]" aria-hidden />
                {ar ? "طلباتي" : "My orders"}
              </Link>
            </div>
          </header>

          <div className="flex min-h-[56dvh] flex-col bg-white">
            <div className="flex-1 space-y-4 overflow-y-auto px-3 py-5 sm:px-6" aria-live="polite">
              {messages.length === 0 ? (
                <div className="mx-auto flex max-w-xl flex-col items-center py-8 text-center sm:py-14">
                  <HanaAvatar3D size={156} state={sending ? "think" : avatarState} staticMode />
                  <h2 className="mt-4 text-lg font-black">
                    {ar ? "كيف أساعدك داخل HΛW¥Λ STORE؟" : "How can I help inside HΛW¥Λ STORE?"}
                  </h2>
                  <p className="mt-2 max-w-md text-sm leading-6 text-neutral-500">
                    {ar
                      ? "اسأل عن المنتجات أو الأسعار المنشورة أو التسوق أو السلة أو الطلبات أو الحساب أو سياسات المتجر."
                      : "Ask about published products, prices, shopping, cart, orders, account or store policies."}
                  </p>
                  <div className="mt-5 grid w-full gap-2 sm:grid-cols-2">
                    {suggestions.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => void submitMessage(suggestion)}
                        className="min-h-12 rounded-xl border border-neutral-200 bg-neutral-50 px-3 text-start text-xs font-bold leading-5 transition hover:border-blue-200 hover:bg-blue-50"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-7 sm:max-w-[76%] ${
                        message.role === "user"
                          ? "rounded-ee-md bg-[#1769e0] text-white"
                          : "rounded-es-md border border-neutral-200 bg-neutral-50 text-neutral-800"
                      }`}
                    >
                      {message.content}
                    </div>
                  </div>
                ))
              )}
              {sending ? (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-2 rounded-2xl rounded-es-md border border-neutral-200 bg-neutral-50 px-3 py-2 text-xs font-bold text-neutral-500">
                    <HanaAvatar3D size={30} state="think" staticMode />
                    {ar ? `${HANA_MARKET.name} تفكر...` : `${HANA_MARKET.name} is thinking...`}
                  </div>
                </div>
              ) : null}
              {error ? (
                <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-bold text-red-700">
                  {error}
                </p>
              ) : null}
            </div>

            <form onSubmit={onSubmit} className="border-t border-neutral-100 bg-white p-3 sm:p-4">
              <div className="flex items-end gap-2 rounded-2xl border border-neutral-200 bg-neutral-50 p-2 focus-within:border-blue-300 focus-within:ring-4 focus-within:ring-blue-50">
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value.slice(0, 4_000))}
                  placeholder={
                    ar ? `اكتب رسالتك إلى ${HANA_MARKET.name}...` : `Message ${HANA_MARKET.name}...`
                  }
                  rows={1}
                  disabled={sending}
                  aria-label={ar ? "رسالتك" : "Your message"}
                  className="max-h-36 min-h-11 flex-1 resize-none bg-transparent px-2 py-3 text-sm outline-none placeholder:text-neutral-400"
                />
                <button
                  type="submit"
                  disabled={sending || input.trim().length === 0}
                  aria-label={ar ? "إرسال" : "Send"}
                  className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#1769e0] text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {sending ? (
                    <LoaderCircle className="h-5 w-5 animate-spin" aria-hidden />
                  ) : (
                    <Send className="h-5 w-5" aria-hidden />
                  )}
                </button>
              </div>
              <p className="mt-2 text-center text-[10px] font-semibold leading-4 text-neutral-400">
                {ar
                  ? `${HANA_MARKET.name} مخصصة لـ HΛW¥Λ STORE فقط. للبرمجة والتطوير والتدقيق الاحترافي استخدم ${HANA_PRO.name} على garhy.ai.`
                  : `${HANA_MARKET.name} is limited to HΛW¥Λ STORE. For professional coding, development and audits, use ${HANA_PRO.name} at garhy.ai.`}
              </p>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
