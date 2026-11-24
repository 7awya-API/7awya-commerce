import { createFileRoute } from "@tanstack/react-router";

// 180x180 opaque Hawiya Store icon for the iOS home screen.
const DATA_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAALQAAAC0CAIAAACyr5FlAAABeUlEQVR42u3dsQ2AIBBAUTDuAJ3zwUDOB51juICFDYbgewNouPxcRUJMpQV4shkB4kAciANxIA7EgTgQB+JAHCAOxIE4EAfiQByIA3EgDsQB4kAciANxIA7EgTgQB6vZv/zZdR6Dvpxrn2qsa5zU5kAciANxIA7EgTgQB+JAHIgDxIE4EAfiQByIA3EgDsSBOEAciANxIA7EgTgQB+JAHIgDxIE4EAfiQByIA3EgDsSBOBAHiANxIA7EgTgQB+JAHATPeM1t3LNZNgeIA3EgDsSBOBAH4kAciANxgDgQB+JAHIgDcRDcBPtErj24mWZzIA7EgTgQB+JAHIgDxIE4EAfiQByIA3EgDsSBOEAciANxIA7EgTgQB+JAHIgDxIE4EAfiQByIA3EgDsSBOBAHiANxIA7EgTgQB+JAHIgDcYA4eCum0kwBmwNxIA7EgTgQB+JAHIgDcYA4EAfiQByIA3EgDsSBOBAHiANxIA7EgTgQB+JAHIiDf7gBXDUOyk92p9oAAAAASUVORK5CYII=";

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
