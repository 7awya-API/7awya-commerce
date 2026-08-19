import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";

const VENDOR_CHUNK_TARGET_BYTES = 240 * 1024;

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
      // Keep Vite's strict default warning budget visible. Large chunks are a
      // performance defect to optimize, never a warning to suppress.
      chunkSizeWarningLimit: 500,
      // Vite 8 uses Rolldown. Keep frequently reused framework/vendor code in
      // stable, size-bounded chunks for cacheability while entriesAware avoids
      // forcing unrelated dynamic-route dependencies into the public entry.
      // Browser CI separately budgets the total JavaScript actually fetched by
      // the initial route, so this cannot turn file-splitting into a fake pass.
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: "framework",
                test: /node_modules[\\/](?:react|react-dom|scheduler|@tanstack)[\\/]/,
                entriesAware: true,
                maxSize: VENDOR_CHUNK_TARGET_BYTES,
                priority: 20,
              },
              {
                name: "vendor",
                test: /node_modules/,
                entriesAware: true,
                maxSize: VENDOR_CHUNK_TARGET_BYTES,
                priority: 10,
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
