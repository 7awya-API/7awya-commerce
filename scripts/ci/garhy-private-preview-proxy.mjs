#!/usr/bin/env node

import { createHash, timingSafeEqual } from 'node:crypto';
import { createServer, request as httpRequest } from 'node:http';

const listenHost = process.env.GT_PRIVATE_PREVIEW_HOST || '127.0.0.1';
const listenPort = Number(process.env.GT_PRIVATE_PREVIEW_PORT || 4180);
const secret = String(process.env.GT_PRIVATE_PREVIEW_KEY || '');
const upstreamValue = process.env.GT_PRIVATE_PREVIEW_UPSTREAM || 'http://127.0.0.1:4173';
const queryKey = '__gt_preview';
const cookieName = 'gt_preview';

if (listenHost !== '127.0.0.1') {
  throw new Error('GARHY private preview proxy must bind to loopback.');
}
if (!Number.isInteger(listenPort) || listenPort < 1024 || listenPort > 65535) {
  throw new Error('GARHY private preview proxy port is invalid.');
}
if (secret.length < 48 || secret.length > 256) {
  throw new Error('GARHY private preview key must contain 48-256 characters.');
}

const upstream = new URL(upstreamValue);
if (
  upstream.protocol !== 'http:' ||
  !['127.0.0.1', 'localhost'].includes(upstream.hostname) ||
  upstream.username ||
  upstream.password ||
  upstream.search ||
  upstream.hash
) {
  throw new Error('GARHY private preview upstream must be a clean loopback HTTP origin.');
}

const cookieValue = createHash('sha256').update(secret).digest('hex');

function constantTimeEqual(left, right) {
  const a = Buffer.from(String(left || ''));
  const b = Buffer.from(String(right || ''));
  return a.length === b.length && timingSafeEqual(a, b);
}

function parseCookies(header) {
  return String(header || '')
    .split(';')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .reduce((result, entry) => {
      const separator = entry.indexOf('=');
      if (separator <= 0) return result;
      const name = entry.slice(0, separator).trim();
      const value = entry.slice(separator + 1).trim();
      result[name] = value;
      return result;
    }, {});
}

function previewHeaders(extra = {}) {
  return {
    'x-robots-tag': 'noindex, nofollow, noarchive',
    'cache-control': 'no-store',
    'cdn-cache-control': 'no-store',
    'x-garhy-preview-mode': 'private-quick-tunnel',
    ...extra,
  };
}

function unauthorized(response) {
  response.writeHead(
    401,
    previewHeaders({
      'content-type': 'text/plain; charset=utf-8',
      'www-authenticate': 'GARHY-Preview',
    }),
  );
  response.end('GARHY TECH private Preview access required.');
}

function stripPreviewCookie(cookieHeader) {
  const retained = String(cookieHeader || '')
    .split(';')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .filter((entry) => !entry.startsWith(`${cookieName}=`));
  return retained.join('; ');
}

function proxyRequest(request, response, cleanPath) {
  const headers = { ...request.headers };
  headers.host = upstream.host;
  headers['x-forwarded-proto'] = 'https';
  headers['x-forwarded-host'] = request.headers.host || '';

  const applicationCookies = stripPreviewCookie(headers.cookie);
  if (applicationCookies) headers.cookie = applicationCookies;
  else delete headers.cookie;

  for (const name of [
    'connection',
    'keep-alive',
    'proxy-authenticate',
    'proxy-authorization',
    'te',
    'trailer',
    'transfer-encoding',
    'upgrade',
    'x-garhy-preview-key',
  ]) {
    delete headers[name];
  }

  const upstreamRequest = httpRequest(
    {
      protocol: upstream.protocol,
      hostname: upstream.hostname,
      port: upstream.port,
      method: request.method,
      path: cleanPath,
      headers,
    },
    (upstreamResponse) => {
      const responseHeaders = { ...upstreamResponse.headers };
      for (const name of [
        'connection',
        'keep-alive',
        'proxy-authenticate',
        'proxy-authorization',
        'te',
        'trailer',
        'transfer-encoding',
        'upgrade',
      ]) {
        delete responseHeaders[name];
      }

      Object.assign(responseHeaders, previewHeaders());
      response.writeHead(upstreamResponse.statusCode || 502, responseHeaders);
      upstreamResponse.pipe(response);
    },
  );

  upstreamRequest.on('error', () => {
    if (!response.headersSent) {
      response.writeHead(
        502,
        previewHeaders({ 'content-type': 'text/plain; charset=utf-8' }),
      );
    }
    response.end('GARHY TECH Preview upstream is unavailable.');
  });

  request.pipe(upstreamRequest);
}

const server = createServer((request, response) => {
  let requestUrl;
  try {
    requestUrl = new URL(request.url || '/', 'https://garhy-preview.invalid');
  } catch {
    unauthorized(response);
    return;
  }

  const suppliedQueryKey = requestUrl.searchParams.get(queryKey) || '';
  const suppliedHeaderKey = String(request.headers['x-garhy-preview-key'] || '');
  const cookies = parseCookies(request.headers.cookie);
  const hasCookie = constantTimeEqual(cookies[cookieName], cookieValue);
  const hasHeader = constantTimeEqual(suppliedHeaderKey, secret);
  const hasQuery = constantTimeEqual(suppliedQueryKey, secret);

  if (!hasCookie && !hasHeader && !hasQuery) {
    unauthorized(response);
    return;
  }

  if (hasQuery) {
    requestUrl.searchParams.delete(queryKey);
    const cleanLocation = `${requestUrl.pathname}${requestUrl.search}` || '/';
    response.writeHead(
      303,
      previewHeaders({
        location: cleanLocation,
        'set-cookie': `${cookieName}=${cookieValue}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=3600`,
      }),
    );
    response.end();
    return;
  }

  const cleanPath = `${requestUrl.pathname}${requestUrl.search}` || '/';
  proxyRequest(request, response, cleanPath);
});

await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.listen(listenPort, listenHost, resolve);
});

console.log(`GARHY_PRIVATE_PREVIEW_PROXY=READY http://${listenHost}:${listenPort}`);

let shuttingDown = false;
function shutdown() {
  if (shuttingDown) return;
  shuttingDown = true;
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5_000).unref();
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
