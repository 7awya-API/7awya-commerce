import { createFileRoute } from "@tanstack/react-router";

// 180x180 opaque Hawiya HGT monogram for the iOS home screen.
const DATA_BASE64 =
  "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";

let cached: Uint8Array<ArrayBuffer> | undefined;

function bytes() {
  if (!cached) {
    const bin = atob(DATA_BASE64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    cached = out;
  }
  return cached;
}

export const Route = createFileRoute("/apple-touch-icon.png")({
  server: {
    handlers: {
      GET: () =>
        new Response(bytes(), {
          headers: {
            "content-type": "image/png",
            "cache-control": "public, max-age=604800, stale-while-revalidate=86400",
          },
        }),
    },
  },
});
