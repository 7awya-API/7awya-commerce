import { fileURLToPath } from "node:url";
import process from "node:process";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";

export default defineConfig(({ command, mode }) => {
  // Inline VITE_* env vars so they are available in both client and SSR bundles.
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const define: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    define[`import.meta.env.${key}`] = JSON.stringify(value);
  }

  return {
    base: "/",
    define,
    // Use Lightning CSS in dev and build so the preview matches the built output
    // (PostCSS-only dev can mask build-time CSS transforms).
    css: { transformer: "lightningcss" },
    build: {
      // Keep Vite's strict warning budget visible. Large chunks are a performance
      // defect to optimize, never a warning to suppress. Let Rolldown split
      // the static storefront without shipping an unused animation runtime.
      chunkSizeWarningLimit: 500,
      rolldownOptions: {
        preserveEntrySignatures: "allow-extension",
        output: {
          strictExecutionOrder: true,
          codeSplitting: {
            groups: [],
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
        "framer-motion": fileURLToPath(new URL("./src/components/motion/static-runtime.tsx", import.meta.url)),
        ...(process.env.NITRO_PRESET === "cloudflare_module"
          ? {}
          : { "cloudflare:workers": fileURLToPath(new URL("./src/lib/ai/cloudflare-workers.node.ts", import.meta.url)) }),
      },
      dedupe: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        "react/jsx-dev-runtime",
        "@tanstack/react-query",
        "@tanstack/query-core",
      ],
    },
    plugins: [
      tailwindcss(),
      tanstackStart({
        importProtection: {
          behavior: "error",
          client: {
            files: ["**/server/**"],
            specifiers: ["server-only"],
          },
        },
        // Route the bundled server entry through src/server.ts (SSR error wrapper).
        server: { entry: "server" },
      }),
      // Let Nitro auto-detect the deployment platform.
      // The Cloudflare options only apply when the build runs with
      // NITRO_PRESET=cloudflare_module (see `build:cloudflare` / `ci`).
      // - name MUST equal the Worker connected to Workers Builds (garhy-market-store).
      // - previews: {} is required by `wrangler preview` on pull-request branches.
      // - keep_vars keeps the variables managed in the Cloudflare dashboard.
      // - compatibilityDate is pinned to the date the live Worker already runs,
      //   instead of the build day, which the runtime may not support yet.
      ...(command === "build"
        ? [
            nitro({
              compatibilityDate: "2026-10-10",
              cloudflare: {
                wrangler: {
                  name: "garhy-market-store",
                  keep_vars: true,
                  ai: { binding: "AI" },
                  observability: { enabled: true },
                  // Workers AI is a stateless API binding; expose the same
                  // model binding to branch Previews without sharing commerce
                  // databases, storage, credentials or other production data.
                  previews: {
                    ai: { binding: "AI" },
                  },
                } as Record<string, unknown>,
              },
            }),
          ]
        : []),
      viteReact(),
    ],
    server: {
      host: "0.0.0.0",
      port: 5000,
      allowedHosts: true,
      watch: {
        ignored: ["**/node_modules/**", "**/.git/**", "**/.cache/**", "**/.output/**"],
        awaitWriteFinish: { stabilityThreshold: 1000, pollInterval: 100 },
      },
    },
  };
});
