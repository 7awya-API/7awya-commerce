import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const BUCKET = "bank-transfer-receipts";
const MAX_FILE_SIZE = 10 * 1024 * 1024;
const MAX_BODY_SIZE = 11 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

function isAllowedOrigin(origin: string | null) {
  if (!origin) return false;
  if (origin === "https://bank-transfer-card.vercel.app") return true;
  if (origin === "https://bank-transfer-card-garhy.vercel.app") return true;
  return /^https:\/\/bank-transfer-card-[a-z0-9-]+-garhy\.vercel\.app$/i.test(origin);
}

function cors(origin: string | null) {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Max-Age": "86400",
    "Vary": "Origin",
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  };
  if (isAllowedOrigin(origin) && origin) headers["Access-Control-Allow-Origin"] = origin;
  return headers;
}

function json(origin: string | null, status: number, body: Record<string, unknown>) {
  return new Response(JSON.stringify(body), { status, headers: cors(origin) });
}

function cleanText(value: FormDataEntryValue | null, max: number) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").slice(0, max);
}

function validMagic(bytes: Uint8Array, type: string) {
  if (type === "image/jpeg") {
    return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }
  if (type === "image/png") {
    return bytes.length >= 8 && [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
      .every((value, index) => bytes[index] === value);
  }
  if (type === "image/webp") {
    return bytes.length >= 12 &&
      new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
      new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
  }
  if (type === "application/pdf") {
    return bytes.length >= 4 && new TextDecoder().decode(bytes.slice(0, 4)) === "%PDF";
  }
  return false;
}

async function sha256Hex(input: string) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(digest)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function serviceFetch(path: string, init: RequestInit) {
  return fetch(`${SUPABASE_URL}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${SERVICE_ROLE_KEY}`,
      apikey: SERVICE_ROLE_KEY,
      Accept: "application/json",
      ...(init.headers ?? {}),
    },
  });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin");

  if (req.method === "OPTIONS") {
    if (!isAllowedOrigin(origin)) return new Response(null, { status: 403, headers: cors(origin) });
    return new Response(null, { status: 204, headers: cors(origin) });
  }

  if (req.method !== "POST") return json(origin, 405, { error: "method_not_allowed" });
  if (!isAllowedOrigin(origin)) return json(origin, 403, { error: "origin_not_allowed" });

  const contentType = req.headers.get("content-type") || "";
  if (!contentType.toLowerCase().startsWith("multipart/form-data")) {
    return json(origin, 415, { error: "unsupported_content_type" });
  }

  const contentLength = Number(req.headers.get("content-length") || "0");
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_SIZE) {
    return json(origin, 413, { error: "request_too_large", message: "الحد الأقصى لحجم الإيصال 10 MB." });
  }

  const forwarded = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const userAgent = req.headers.get("user-agent") || "unknown";
  const clientHash = await sha256Hex(`${forwarded}|${userAgent}|bank-transfer-v1`);

  const rateResponse = await serviceFetch("/rest/v1/rpc/bank_transfer_claim_upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ p_client_hash: clientHash }),
  });
  if (!rateResponse.ok) return json(origin, 503, { error: "rate_limit_check_failed" });

  const allowed = await rateResponse.json();
  if (allowed !== true) {
    return json(origin, 429, {
      error: "too_many_requests",
      message: "تم تجاوز الحد المسموح. حاول لاحقًا.",
    });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return json(origin, 400, { error: "invalid_form" });
  }

  const honeypot = cleanText(form.get("website"), 200);
  if (honeypot) return json(origin, 200, { ok: true });

  const senderAccountName = cleanText(form.get("sender_account_name"), 120);
  const senderBank = cleanText(form.get("sender_bank"), 120);
  const contactPhone = cleanText(form.get("contact_phone"), 40);
  const phoneDigits = contactPhone.replace(/\D/g, "");
  const paymentMethod = cleanText(form.get("payment_method"), 30);
  const destinationReference = cleanText(form.get("destination_reference"), 30);
  const destinationCurrency = cleanText(form.get("destination_currency"), 10);
  const amountRaw = cleanText(form.get("amount"), 40);
  const transferReference = cleanText(form.get("transfer_reference"), 120);
  const transferDateRaw = cleanText(form.get("transfer_date"), 50);
  const termsAccepted = cleanText(form.get("terms_accepted"), 10) === "true";
  const ownAccountConfirmed = cleanText(form.get("own_account_confirmed"), 10) === "true";
  const thirdParty = cleanText(form.get("is_third_party"), 10) === "true" || !ownAccountConfirmed;
  const receipt = form.get("receipt");

  if (senderAccountName.length < 2) {
    return json(origin, 422, { error: "sender_name_required", message: "اكتب اسم صاحب الحساب المُحوِّل." });
  }
  if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    return json(origin, 422, {
      error: "sender_phone_required",
      message: "اكتب رقم الهاتف المرتبط بالحساب أو المحفظة المُحوِّلة بشكل صحيح.",
    });
  }
  if (!termsAccepted) {
    return json(origin, 422, { error: "terms_required", message: "يجب الموافقة على الشروط قبل الإرسال." });
  }
  if (thirdParty) {
    return json(origin, 422, {
      error: "third_party_rejected",
      message: "التحويل من طرف ثالث مرفوض. يجب أن يكون التحويل من حساب باسم مقدم الطلب نفسه.",
    });
  }

  const validDestination =
    (paymentMethod === "instapay" && destinationReference === "instapay" && destinationCurrency === "EGP") ||
    (paymentMethod === "bank_transfer" && destinationReference === "egp_iban" && destinationCurrency === "EGP") ||
    (paymentMethod === "bank_transfer" && destinationReference === "eur_iban" && destinationCurrency === "EUR");
  if (!validDestination) return json(origin, 422, { error: "invalid_destination" });

  const amount = Number(amountRaw);
  if (!Number.isFinite(amount) || amount <= 0 || amount > 100000000) {
    return json(origin, 422, { error: "invalid_amount", message: "أدخل مبلغ تحويل صحيح." });
  }

  let transferDate: string | null = null;
  if (transferDateRaw) {
    const parsed = new Date(transferDateRaw);
    if (Number.isNaN(parsed.getTime())) return json(origin, 422, { error: "invalid_transfer_date" });
    transferDate = parsed.toISOString();
  }

  if (!(receipt instanceof File)) {
    return json(origin, 422, { error: "receipt_required", message: "ارفع صورة أو ملف إيصال التحويل." });
  }
  if (!ALLOWED_TYPES.has(receipt.type)) {
    return json(origin, 415, {
      error: "unsupported_file_type",
      message: "الصيغ المسموحة: JPG, PNG, WEBP, PDF.",
    });
  }
  if (receipt.size <= 0 || receipt.size > MAX_FILE_SIZE) {
    return json(origin, 413, { error: "file_too_large", message: "الحد الأقصى لحجم الملف 10 MB." });
  }

  const buffer = new Uint8Array(await receipt.arrayBuffer());
  if (!validMagic(buffer, receipt.type)) {
    return json(origin, 415, { error: "file_signature_mismatch", message: "نوع الملف لا يطابق محتواه." });
  }

  const extension = receipt.type === "image/jpeg"
    ? "jpg"
    : receipt.type === "image/png"
      ? "png"
      : receipt.type === "image/webp"
        ? "webp"
        : "pdf";
  const objectId = crypto.randomUUID();
  const objectPath = `${new Date().toISOString().slice(0, 10)}/${objectId}.${extension}`;

  const uploadResponse = await serviceFetch(`/storage/v1/object/${BUCKET}/${objectPath}`, {
    method: "POST",
    headers: { "Content-Type": receipt.type, "x-upsert": "false" },
    body: buffer,
  });

  if (!uploadResponse.ok) {
    console.error("receipt_upload_failed", uploadResponse.status, await uploadResponse.text());
    return json(origin, 502, { error: "receipt_upload_failed", message: "تعذر رفع الإيصال. حاول مرة أخرى." });
  }

  const insertPayload = {
    payer_name: senderAccountName,
    sender_account_name: senderAccountName,
    sender_bank: senderBank || null,
    contact_phone: phoneDigits,
    payment_method: paymentMethod,
    destination_currency: destinationCurrency,
    destination_reference: destinationReference,
    amount,
    transfer_date: transferDate,
    transfer_reference: transferReference || null,
    receipt_object_path: objectPath,
    receipt_original_name: receipt.name.slice(0, 255),
    receipt_mime_type: receipt.type,
    receipt_size_bytes: receipt.size,
    is_third_party: false,
    terms_accepted: true,
    terms_version: "2026-08-23-v3",
    status: "pending",
    source: "web",
  };

  const insertResponse = await serviceFetch("/rest/v1/bank_transfer_submissions?select=public_reference,status", {
    method: "POST",
    headers: { "Content-Type": "application/json", Prefer: "return=representation" },
    body: JSON.stringify(insertPayload),
  });

  if (!insertResponse.ok) {
    console.error("submission_insert_failed", insertResponse.status, await insertResponse.text());
    await serviceFetch(`/storage/v1/object/${BUCKET}/${objectPath}`, { method: "DELETE" });
    return json(origin, 500, {
      error: "submission_failed",
      message: "تعذر تسجيل التحويل. لم يتم اعتماد أي بيانات.",
    });
  }

  const rows = await insertResponse.json();
  const row = Array.isArray(rows) ? rows[0] : null;
  return json(origin, 201, {
    ok: true,
    status: row?.status ?? "pending",
    reference: row?.public_reference ?? null,
    message: "تم استلام الإيصال للمراجعة. رفع الإيصال لا يعني تأكيد استلام المبلغ أو اعتماده.",
  });
});
