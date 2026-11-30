import process from "node:process";

import type { CommerceLocale, NativeCheckoutResult } from "./native-commerce.server";

/**
 * HΛW¥Λ × GΛRH¥ TΞCH order confirmation (zero-cost: Resend free tier, REST only).
 *
 * Enabled only when RESEND_API_KEY and GT_ORDER_EMAIL_FROM are configured on the
 * server. Optional GT_ORDER_NOTIFY_EMAIL receives an internal copy so the store
 * team sees every new order immediately. Failures are logged and swallowed: a
 * notification problem must never fail or roll back an order that was placed.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatMoney(amount: number, currency: string, locale: CommerceLocale): string {
  try {
    return new Intl.NumberFormat(locale === "ar" ? "ar" : "en-US", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${amount.toFixed(2)} ${currency}`;
  }
}

function storeOrigin(): string {
  const raw = (process.env.GT_PUBLIC_SITE_URL || "https://store.garhy.tech").trim();
  try {
    const url = new URL(raw);
    return url.protocol === "https:" ? url.origin : "https://store.garhy.tech";
  } catch {
    return "https://store.garhy.tech";
  }
}

export function renderOrderConfirmation(input: {
  orderNumber: number;
  customerName: string;
  totalLabel: string | null;
  cashOnDelivery: boolean;
  locale: CommerceLocale;
  ordersUrl: string;
}): { subject: string; html: string; text: string } {
  const ar = input.locale === "ar";
  const name = escapeHtml(input.customerName || (ar ? "عميلنا العزيز" : "Valued customer"));
  const subject = ar
    ? `تم استلام طلبك رقم #${input.orderNumber} — HΛW¥Λ × GΛRH¥ TΞCH`
    : `Order #${input.orderNumber} received — HΛW¥Λ × GΛRH¥ TΞCH`;
  const lines = ar
    ? [
        `مرحبًا ${name}،`,
        `شكرًا لتسوقك من HΛW¥Λ × GΛRH¥ TΞCH. استلمنا طلبك رقم #${input.orderNumber} وهو الآن قيد المراجعة.`,
        input.totalLabel ? `إجمالي الطلب: ${escapeHtml(input.totalLabel)}` : "",
        input.cashOnDelivery ? "طريقة الدفع: الدفع عند الاستلام." : "",
        "سنرسل إليك تحديثًا عند تأكيد الطلب وشحنه.",
      ]
    : [
        `Hello ${name},`,
        `Thank you for shopping at HΛW¥Λ × GΛRH¥ TΞCH. We received order #${input.orderNumber} and it is now under review.`,
        input.totalLabel ? `Order total: ${escapeHtml(input.totalLabel)}` : "",
        input.cashOnDelivery ? "Payment method: cash on delivery." : "",
        "We will update you when the order is confirmed and shipped.",
      ];
  const body = lines.filter(Boolean);
  const cta = ar ? "متابعة طلباتي" : "View my orders";
  const html = `<!doctype html><html lang="${ar ? "ar" : "en"}" dir="${ar ? "rtl" : "ltr"}"><body style="margin:0;background:#f4f7fb;font-family:Tahoma,Arial,sans-serif;color:#0f1b2d"><table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px"><table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;padding:28px;text-align:${ar ? "right" : "left"}"><tr><td><h1 style="margin:0 0 16px;font-size:20px;color:#1b3cff">HΛW¥Λ × GΛRH¥ TΞCH</h1>${body
    .map((line) => `<p style="margin:0 0 12px;font-size:15px;line-height:1.7">${line}</p>`)
    .join(
      "",
    )}<p style="margin:20px 0 0"><a href="${escapeHtml(input.ordersUrl)}" style="display:inline-block;background:#1b3cff;color:#ffffff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:bold">${cta}</a></p><p style="margin:24px 0 0;font-size:12px;color:#5b6b82">HΛW¥Λ × GΛRH¥ TΞCH by GARHY TECH — store.garhy.tech</p></td></tr></table></td></tr></table></body></html>`;
  const text = [
    ...body.map((line) => line.replace(/&[a-z#0-9]+;/gi, "")),
    `${cta}: ${input.ordersUrl}`,
  ].join("\n");
  return { subject, html, text };
}

async function sendEmail(payload: Record<string, unknown>, apiKey: string): Promise<void> {
  const response = await fetch(RESEND_ENDPOINT, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(8_000),
  });
  if (!response.ok) throw new Error(`Resend responded ${response.status}`);
}

export async function sendOrderConfirmation(input: {
  order: NativeCheckoutResult;
  email: string;
  customerName: string;
  locale: CommerceLocale;
}): Promise<{ sent: boolean; reason?: string }> {
  try {
    if (input.order.idempotentReplay) return { sent: false, reason: "replay" };
    const apiKey = (process.env.RESEND_API_KEY || "").trim();
    const from = (process.env.GT_ORDER_EMAIL_FROM || "").trim();
    if (!apiKey || !from) return { sent: false, reason: "not-configured" };
    if (!EMAIL_PATTERN.test(input.email)) return { sent: false, reason: "invalid-email" };

    const { findNativeOrderSummary } = await import("./native-commerce.server");
    const summary = await findNativeOrderSummary(input.order.orderKey).catch(() => null);
    const message = renderOrderConfirmation({
      orderNumber: input.order.orderId,
      customerName: input.customerName,
      totalLabel: summary ? formatMoney(summary.total, summary.currencyCode, input.locale) : null,
      cashOnDelivery: summary?.paymentMethodId === "cod",
      locale: input.locale,
      ordersUrl: `${storeOrigin()}/account/orders`,
    });

    await sendEmail(
      { from, to: [input.email], subject: message.subject, html: message.html, text: message.text },
      apiKey,
    );

    const notify = (process.env.GT_ORDER_NOTIFY_EMAIL || "").trim();
    if (EMAIL_PATTERN.test(notify)) {
      await sendEmail(
        {
          from,
          to: [notify],
          subject: `[HΛW¥Λ × GΛRH¥ TΞCH] New order #${input.order.orderId}`,
          text: `${message.text}\n\nCustomer: ${input.email}`,
        },
        apiKey,
      ).catch((error) => console.warn("[order-notify] internal copy failed", String(error)));
    }
    return { sent: true };
  } catch (error) {
    console.warn("[order-notify] confirmation failed", String(error));
    return { sent: false, reason: "error" };
  }
}
