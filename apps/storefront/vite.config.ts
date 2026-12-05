import { fileURLToPath } from "node:url";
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
      // defect to optimize, never a warning to suppress. Keep React/TanStack on
      // Rolldown's automatic chunking and isolate only the animation stack. The
      // animation group deliberately does not capture React dependencies.
      chunkSizeWarningLimit: 500,
      rolldownOptions: {
        preserveEntrySignatures: "allow-extension",
        output: {
          strictExecutionOrder: true,
          codeSplitting: {
            groups: [
              {
                name: "animation",
                test: /node_modules[\\/].*(?:framer-motion|motion-dom|motion-utils)[\\/]/,
                includeDependenciesRecursively: false,
                priority: 20,
              },
            ],
          },
        },
      },
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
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
      // Cloudflare Pages Git integration serves this TanStack Start SSR app
      // through Nitro's Pages Functions output. Use the Pages project name here;
      // Pages branch previews and production deploys are managed by Cloudflare.
      ...(command === "build"
        ? [
            nitro({
              // Keep the tested Workers runtime compatibility date stable.
              compatibilityDate: "2026-10-10",
              cloudflare: {
                wrangler: {
                  name: "gt-marketplace-wordpress",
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
