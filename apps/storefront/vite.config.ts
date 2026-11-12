import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import { cloudflare } from "@cloudflare/vite-plugin";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  // Inline VITE_* env vars so they are available in both client and SSR bundles.
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const define: Record<string, string> = {};
  for (const [key, value] of Object.entries(env)) {
    define[`import.meta.env.${key}`] = JSON.stringify(value);
  }

  return {
    base: "/",
    define,
    // Keep Vite's strict warning budget visible. Large chunks are a performance
    // defect to optimize, never a warning to suppress.
    css: { transformer: "lightningcss" },
    build: {
      chunkSizeWarningLimit: 500,
      rolldownOptions: {
        // Keep SSR entry signatures compatible with TanStack Start's server entry.
        preserveEntrySignatures: "allow-extension",
        output: {
          strictExecutionOrder: true,
        },
      },
    },
    // The animation split is a browser-delivery optimization. Keep its
    // non-recursive grouping out of the SSR Worker bundle, where Rolldown
    // requires non-strict entry signatures for this code-splitting mode.
    environments: {
      client: {
        build: {
          rolldownOptions: {
            output: {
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
      cloudflare({ viteEnvironment: { name: "ssr" } }),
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
