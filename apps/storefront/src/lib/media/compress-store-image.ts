export type CompressedStoreImage = {
  blob: Blob;
  width: number;
  height: number;
  originalBytes: number;
  outputBytes: number;
  savedPercent: number;
  filename: string;
};

const MAX_SOURCE_BYTES = 40 * 1024 * 1024;

function targetDimension(kind: string): number {
  if (kind === "hero" || kind === "background" || kind === "banner") return 2560;
  if (kind === "product" || kind === "card" || kind === "category") return 2000;
  return 2200;
}

async function decodeImage(
  file: File,
): Promise<{ source: CanvasImageSource; width: number; height: number; close?: () => void }> {
  if (typeof createImageBitmap === "function") {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    return {
      source: bitmap,
      width: bitmap.width,
      height: bitmap.height,
      close: () => bitmap.close(),
    };
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.decoding = "async";
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error("Unable to decode image."));
      element.src = objectUrl;
    });
    return { source: image, width: image.naturalWidth, height: image.naturalHeight };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function outputSize(width: number, height: number, maxDimension: number) {
  if (width <= maxDimension && height <= maxDimension) return { width, height };
  const scale = Math.min(maxDimension / width, maxDimension / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

function canvasToWebp(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("This browser cannot encode WebP."))),
      "image/webp",
      quality,
    );
  });
}

/**
 * Local-first image optimization for GT COMMERCE OS.
 *
 * The original file never leaves the device: decode, resize and WebP encoding
 * happen in-browser. Only the optimized blob is uploaded through a signed
 * server-authorized Storage ticket.
 */
export async function compressStoreImage(file: File, kind: string): Promise<CompressedStoreImage> {
  if (!file.type.startsWith("image/")) throw new Error("Please choose an image file.");
  if (file.size < 1 || file.size > MAX_SOURCE_BYTES) {
    throw new Error("Image must be smaller than 40 MB.");
  }

  const decoded = await decodeImage(file);
  try {
    const size = outputSize(decoded.width, decoded.height, targetDimension(kind));
    const canvas = document.createElement("canvas");
    canvas.width = size.width;
    canvas.height = size.height;

    const context = canvas.getContext("2d", { alpha: true });
    if (!context) throw new Error("Image processing is unavailable in this browser.");

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";
    context.drawImage(decoded.source, 0, 0, size.width, size.height);

    let blob = await canvasToWebp(canvas, 0.86);
    // Signed media uploads are capped at 12 MB. A second quality pass is used
    // only for unusually large/high-entropy source images.
    if (blob.size > 12 * 1024 * 1024) blob = await canvasToWebp(canvas, 0.78);
    if (blob.size > 12 * 1024 * 1024)
      throw new Error("Optimized image is still larger than 12 MB.");

    const base =
      file.name
        .replace(/\.[^.]+$/, "")
        .replace(/[^a-zA-Z0-9._-]+/g, "-")
        .slice(0, 120) || "store-image";
    const savedPercent = Math.max(0, Math.round((1 - blob.size / file.size) * 100));

    return {
      blob,
      width: size.width,
      height: size.height,
      originalBytes: file.size,
      outputBytes: blob.size,
      savedPercent,
      filename: `${base}.webp`,
    };
  } finally {
    decoded.close?.();
  }
}
