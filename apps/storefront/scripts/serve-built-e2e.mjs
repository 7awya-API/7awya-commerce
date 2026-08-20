import { spawn } from "node:child_process";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer, get as httpGet, request as httpRequest } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createGzip } from "node:zlib";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const storefrontRoot = path.resolve(scriptDirectory, "..");
const publicRoot = path.join(storefrontRoot, ".output", "public");
const serverEntry = path.join(storefrontRoot, ".output", "server", "index.mjs");

const publicHost = process.env.HOST || "127.0.0.1";
const publicPort = Number(process.env.PORT || 4173);
const backendHost = "127.0.0.1";
const backendPort = Number(process.env.GARHY_E2E_BACKEND_PORT || 4174);

const mimeTypes = new Map([
  [".css", "text/css; charset=utf-8"],
  [".gif", "image/gif"],
  [".html", "text/html; charset=utf-8"],
  [".ico", "image/x-icon"],
  [".jpeg", "image/jpeg"],
  [".jpg", "image/jpeg"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".webm", "video/webm"],
  [".webp", "image/webp"],
  [".woff", "font/woff"],
  [".woff2", "font/woff2"],
]);

function isInsidePublicRoot(candidate) {
  const relative = path.relative(publicRoot, candidate);
  return relative !== "" && !relative.startsWith("..") && !path.isAbsolute(relative);
}

function acceptsGzip(req) {
  return /(?:^|,)\s*gzip\s*(?:;|,|$)/i.test(String(req.headers["accept-encoding"] || ""));
}

function isCompressible(contentType) {
  const value = String(contentType || "").toLowerCase();
  return (
    value.startsWith("text/") ||
    value.includes("javascript") ||
    value.includes("application/json") ||
    value.includes("image/svg+xml")
  );
}

function withVaryAcceptEncoding(headers) {
  const current = String(headers.vary || "");
  const vary = current
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  if (!vary.some((item) => item.toLowerCase() === "accept-encoding")) {
    vary.push("Accept-Encoding");
  }
  return vary.join(", ");
}

async function resolveStaticFile(requestUrl) {
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(requestUrl, "http://garhy.local").pathname);
  } catch {
    return null;
  }

  if (pathname === "/") return null;
  const candidate = path.resolve(publicRoot, `.${pathname}`);
  if (!isInsidePublicRoot(candidate)) return null;

  try {
    const metadata = await stat(candidate);
    return metadata.isFile() ? { candidate, metadata } : null;
  } catch {
    return null;
  }
}

function proxyToNitro(req, res) {
  const headers = { ...req.headers, host: `${backendHost}:${backendPort}` };
  const upstream = httpRequest(
    {
      hostname: backendHost,
      port: backendPort,
      method: req.method,
      path: req.url,
      headers,
    },
    (upstreamResponse) => {
      const responseHeaders = { ...upstreamResponse.headers };
      const contentType = responseHeaders["content-type"];
      const canCompress =
        req.method !== "HEAD" &&
        acceptsGzip(req) &&
        !responseHeaders["content-encoding"] &&
        isCompressible(contentType);

      if (!canCompress) {
        res.writeHead(upstreamResponse.statusCode || 502, responseHeaders);
        upstreamResponse.pipe(res);
        return;
      }

      delete responseHeaders["content-length"];
      responseHeaders["content-encoding"] = "gzip";
      responseHeaders.vary = withVaryAcceptEncoding(responseHeaders);
      res.writeHead(upstreamResponse.statusCode || 502, responseHeaders);
      upstreamResponse.pipe(createGzip({ level: 6 })).pipe(res);
    },
  );

  upstream.on("error", (error) => {
    if (!res.headersSent) {
      res.writeHead(502, { "content-type": "text/plain; charset=utf-8" });
    }
    res.end(`GARHY E2E upstream error: ${error.message}`);
  });

  req.pipe(upstream);
}

async function waitForNitro(timeoutMs = 30_000) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < timeoutMs) {
    const ready = await new Promise((resolve) => {
      const request = httpGet(
        { hostname: backendHost, port: backendPort, path: "/", timeout: 1_500 },
        (response) => {
          response.resume();
          resolve(Boolean(response.statusCode && response.statusCode < 500));
        },
      );
      request.on("error", () => resolve(false));
      request.on("timeout", () => {
        request.destroy();
        resolve(false);
      });
    });

    if (ready) return;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`Nitro did not become ready on ${backendHost}:${backendPort}`);
}

const nitro = spawn(process.execPath, [serverEntry], {
  cwd: storefrontRoot,
  env: {
    ...process.env,
    HOST: backendHost,
    PORT: String(backendPort),
  },
  stdio: ["ignore", "inherit", "inherit"],
});

nitro.once("error", (error) => {
  console.error("[GARHY E2E] Unable to start Nitro:", error);
  process.exitCode = 1;
});

await waitForNitro();

const server = createServer(async (req, res) => {
  const staticFile = await resolveStaticFile(req.url || "/");
  if (!staticFile) {
    proxyToNitro(req, res);
    return;
  }

  const contentType = mimeTypes.get(path.extname(staticFile.candidate).toLowerCase());
  const canCompress = req.method !== "HEAD" && acceptsGzip(req) && isCompressible(contentType);
  const headers = {
    ...(contentType ? { "content-type": contentType } : {}),
    "cache-control": "no-store",
  };

  if (canCompress) {
    headers["content-encoding"] = "gzip";
    headers.vary = "Accept-Encoding";
  } else {
    headers["content-length"] = staticFile.metadata.size;
  }

  res.writeHead(200, headers);

  if (req.method === "HEAD") {
    res.end();
    return;
  }

  const stream = createReadStream(staticFile.candidate);
  if (canCompress) {
    stream.pipe(createGzip({ level: 6 })).pipe(res);
  } else {
    stream.pipe(res);
  }
});

await new Promise((resolve, reject) => {
  server.once("error", reject);
  server.listen(publicPort, publicHost, resolve);
});

console.log(`[GARHY E2E] Production-like storefront listening on http://${publicHost}:${publicPort}`);

let shuttingDown = false;
function shutdown(signal) {
  if (shuttingDown) return;
  shuttingDown = true;
  console.log(`[GARHY E2E] ${signal}: shutting down`);
  server.close(() => {
    if (!nitro.killed) nitro.kill("SIGTERM");
    process.exit(0);
  });
  setTimeout(() => {
    if (!nitro.killed) nitro.kill("SIGKILL");
    process.exit(1);
  }, 5_000).unref();
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

nitro.once("exit", (code, signal) => {
  if (shuttingDown) return;
  console.error(`[GARHY E2E] Nitro exited unexpectedly (${signal || code})`);
  server.close(() => process.exit(code || 1));
});
