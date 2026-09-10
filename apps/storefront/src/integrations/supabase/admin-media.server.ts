import { randomUUID } from "node:crypto";
import process from "node:process";
import { createClient } from "@supabase/supabase-js";

const MEDIA_BUCKET = "store-media" as const;
const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;
const ALLOWED_MIME_TYPES = ["image/webp", "image/png", "image/jpeg", "image/avif"] as const;

function serviceClient() {
  const url = (process.env.SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();
  if (!url || !key) throw new Error("GARHY media storage is not configured on this server.");

  return createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
}

let bucketReady = false;

async function ensureMediaBucket() {
  if (bucketReady) return;
  const client = serviceClient();
  const { data, error } = await client.storage.getBucket(MEDIA_BUCKET);

  if (!data) {
    if (error && !String(error.message).toLowerCase().includes("not found")) {
      throw new Error("Unable to inspect GARHY media storage.");
    }
    const { error: createError } = await client.storage.createBucket(MEDIA_BUCKET, {
      public: true,
      fileSizeLimit: MAX_UPLOAD_BYTES,
      allowedMimeTypes: [...ALLOWED_MIME_TYPES],
    });
    if (createError && !String(createError.message).toLowerCase().includes("already exists")) {
      throw new Error("Unable to initialize GARHY media storage.");
    }
  }

  bucketReady = true;
}

function extensionForMime(mimeType: string): string {
  if (mimeType === "image/png") return "png";
  if (mimeType === "image/jpeg") return "jpg";
  if (mimeType === "image/avif") return "avif";
  return "webp";
}

export async function createStoreMediaUploadTicket(input: {
  kind: string;
  mimeType: string;
}): Promise<{ bucket: typeof MEDIA_BUCKET; path: string; token: string; publicUrl: string }> {
  if (!(ALLOWED_MIME_TYPES as readonly string[]).includes(input.mimeType)) {
    throw new Error("Unsupported image format.");
  }
  await ensureMediaBucket();

  const client = serviceClient();
  const safeKind = /^[a-z][a-z0-9-]{0,31}$/.test(input.kind) ? input.kind : "other";
  const now = new Date();
  const path = `${safeKind}/${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}.${extensionForMime(input.mimeType)}`;

  const { data, error } = await client.storage.from(MEDIA_BUCKET).createSignedUploadUrl(path);
  if (error || !data?.token) throw new Error("Unable to create a secure media upload ticket.");

  const { data: publicData } = client.storage.from(MEDIA_BUCKET).getPublicUrl(path);
  return {
    bucket: MEDIA_BUCKET,
    path,
    token: data.token,
    publicUrl: publicData.publicUrl,
  };
}
