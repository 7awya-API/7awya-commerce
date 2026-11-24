import { createFileRoute } from "@tanstack/react-router";

// 96x96 Hawiya Store favicon (multiple of 48px, as Google Search recommends).
const DATA_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAGAAAABgCAIAAABt+uBvAAABAUlEQVR42u3cMQ7BUACAYRVtYpfQgcnKLTiHlRNwAk5gdg5uwWoQBga7RAdOICmpkvb759em+fLey0vaNGiODxW9rooAECBAgAABAgRIgAABAgQIULGqfXzlZhb32lH68cPFeXu8Z/LQ/U60nsbpx+9O98H8bAZZYoAAAQIESIAAAQIECBAgQAIECBAgQIAAAQIkQIAqf/bq+d2Wo8YteWRyq3oYFBCo2wotMXsQIAECBAhQKQ+K+0uS4UExt1NVfkCT1fVXH3FaYoAAAQIECJAAAQIECBAgQIAECBAgQIAAAQIECAEgQN8s8D9pMwgQIECAAAECJECAAAECBAhQqXoCqk8gFYVsaesAAAAASUVORK5CYII=";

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

export const Route = createFileRoute("/favicon-96.png")({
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
