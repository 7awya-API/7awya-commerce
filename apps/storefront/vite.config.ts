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
      // Keep the standard strict warning budget visible. If a chunk exceeds
      // 500 kB, optimize/split it rather than hiding the warning.
      chunkSizeWarningLimit: 500,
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
        // Start exposes the Router bundler options under router.plugin in the
        // pinned 1.168.x line. Auto-split non-critical route configuration so
        // public bootstrap code contains only what the matched route requires.
        router: {
          plugin: {
            autoCodeSplitting: true,
          },
        },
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
      // Let Nitro auto-detect the deployment platform (including Vercel).
      ...(command === "build" ? [nitro()] : []),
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
