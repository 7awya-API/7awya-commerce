import process from "node:process";
import { z } from "zod";

const DEFAULT_MODEL = "gpt-5.6-terra";
const OPENAI_RESPONSES_URL = "https://api.openai.com/v1/responses";

const generatedProductCopySchema = z.object({
  titleAr: z.string().trim().min(1).max(240),
  titleEn: z.string().trim().min(1).max(240),
  descriptionAr: z.string().trim().min(20).max(8_000),
  descriptionEn: z.string().trim().min(20).max(8_000),
});

export type GeneratedProductCopy = z.infer<typeof generatedProductCopySchema> & {
  model: string;
};

export type ProductWriterInput = {
  titleAr?: string;
  titleEn?: string;
  brandName?: string;
  sku?: string;
  price?: number;
  currencyCode?: string;
  existingDescriptionAr?: string;
  existingDescriptionEn?: string;
};

type OpenAIResponsePayload = {
  status?: string;
  model?: string;
  error?: { message?: string } | null;
  output?: Array<{
    type?: string;
    content?: Array<{
      type?: string;
      text?: string;
    }>;
  }>;
};

function getApiKey(): string {
  const key = (process.env.OPENAI_API_KEY || "").trim();
  if (!key) throw new Error("OpenAI is not configured for GT COMMERCE OS.");
  return key;
}

function getModel(): string {
  return (process.env.OPENAI_PRODUCT_MODEL || "").trim() || DEFAULT_MODEL;
}

function extractOutputText(payload: OpenAIResponsePayload): string {
  for (const item of payload.output ?? []) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && typeof content.text === "string") {
        return content.text;
      }
    }
  }
  throw new Error("OpenAI returned no product copy.");
}

const outputJsonSchema = {
  type: "object",
  additionalProperties: false,
  properties: {
    titleAr: { type: "string" },
    titleEn: { type: "string" },
    descriptionAr: { type: "string" },
    descriptionEn: { type: "string" },
  },
  required: ["titleAr", "titleEn", "descriptionAr", "descriptionEn"],
} as const;

/**
 * Generate bilingual HΛW¥Λ × GΛRH¥ TΞCH product copy without exposing the API
 * credential to the browser. The model is constrained to facts supplied by the
 * administrator and must not invent specifications, warranties or claims.
 * This runs server-side for administrators only; shoppers never see the vendor.
 */
export async function generateProductCopy(
  input: ProductWriterInput,
): Promise<GeneratedProductCopy> {
  const model = getModel();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 45_000);

  try {
    const response = await fetch(OPENAI_RESPONSES_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${getApiKey()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        store: false,
        reasoning: { effort: "low" },
        max_output_tokens: 2_000,
        instructions:
          "You are the bilingual product-copy engine for HΛW¥Λ × GΛRH¥ TΞCH by GARHY TECH. Write premium, concise, conversion-oriented ecommerce copy in natural Arabic and English. Use ONLY facts supplied in the input. Never invent specifications, compatibility, certifications, warranty terms, country of origin, delivery promises, discounts, medical/safety claims, or performance numbers. Preserve brand names, model identifiers and SKU exactly. Arabic must read natively rather than as a literal translation. If a fact is unknown, omit it. Never mention AI, the model or its vendor in the copy. Return only the requested structured output.",
        input: JSON.stringify({
          product: {
            title_ar: input.titleAr || null,
            title_en: input.titleEn || null,
            brand: input.brandName || null,
            sku: input.sku || null,
            price: Number.isFinite(input.price) ? input.price : null,
            currency: input.currencyCode || null,
            existing_description_ar: input.existingDescriptionAr || null,
            existing_description_en: input.existingDescriptionEn || null,
          },
          task: "Improve the product titles only when useful and write clear Arabic and English descriptions suitable for a premium marketplace product page. Descriptions should be 2-4 short paragraphs, factual, scannable and free of unsupported claims.",
        }),
        text: {
          verbosity: "low",
          format: {
            type: "json_schema",
            name: "gt_commerce_product_copy",
            strict: true,
            schema: outputJsonSchema,
          },
        },
      }),
      signal: controller.signal,
    });

    const payload = (await response.json().catch(() => ({}))) as OpenAIResponsePayload;
    if (!response.ok || payload.status === "failed") {
      const providerMessage = payload.error?.message?.trim();
      throw new Error(providerMessage || `OpenAI request failed (${response.status}).`);
    }

    const generated = generatedProductCopySchema.parse(JSON.parse(extractOutputText(payload)));
    return { ...generated, model: payload.model || model };
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      throw new Error("OpenAI product writing timed out. Please try again.");
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
