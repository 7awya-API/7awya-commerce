import { createFileRoute } from "@tanstack/react-router";

// 480x252 brand card, served from the Worker (no binary asset in the repo).
const PNG_BASE64 = [
  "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",
  "0S/PbMUgucbvmAAAAABJRU5ErkJggg==",
].join("");

let cached: Uint8Array<ArrayBuffer> | undefined;

function bytes() {
  if (!cached) {
    const bin = atob(PNG_BASE64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) out[i] = bin.charCodeAt(i);
    cached = out;
  }
  return cached;
}

export const Route = createFileRoute("/og.png")({
  server: {
    handlers: {
      GET: () =>
        new Response(bytes(), {
          headers: {
            "content-type": "image/png",
            "cache-control": "public, max-age=31536000, immutable",
          },
        }),
    },
  },
});
