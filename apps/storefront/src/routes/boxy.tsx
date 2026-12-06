import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/boxy")({
  head: () => ({
    meta: [
      { title: "BOXY — HΛW¥Λ × GΛRH¥ TΞCH" },
      { name: "robots", content: "noindex,follow" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/cart", replace: true });
  },
});
