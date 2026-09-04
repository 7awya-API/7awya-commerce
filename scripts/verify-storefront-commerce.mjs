#!/usr/bin/env node

const explicitBase = process.env.GT_WOOCOMMERCE_STORE_API_BASE?.trim();
const wordpressOrigin = process.env.GT_WORDPRESS_ORIGIN?.trim();
const configuredBase =
  explicitBase ||
  (wordpressOrigin ? `${wordpressOrigin.replace(/\/$/, '')}/wp-json/wc/store/v1` : '');

if (!configuredBase) {
  throw new Error(
    'GT_COMMERCE_RELEASE_BLOCKED:MISSING_GT_WOOCOMMERCE_STORE_API_BASE_OR_GT_WORDPRESS_ORIGIN',
  );
}

let parsedBase;
try {
  parsedBase = new URL(configuredBase);
} catch {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:INVALID_STORE_API_URL');
}

if (
  parsedBase.protocol !== 'https:' ||
  parsedBase.username ||
  parsedBase.password ||
  parsedBase.search ||
  parsedBase.hash
) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:STORE_API_MUST_BE_CLEAN_HTTPS');
}

if (['garhy.ai', 'www.garhy.ai'].includes(parsedBase.hostname.toLowerCase())) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:STOREFRONT_HOST_CANNOT_BE_WORDPRESS_ORIGIN');
}

const base = parsedBase.toString().replace(/\/$/, '');
const MAX_ATTEMPTS = 7;
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_BACKOFF_MS = 5_000;

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

function retryDelay(response, attempt) {
  const retryAfter = response?.headers?.get('retry-after')?.trim();
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds) && seconds >= 0) {
      return Math.min(seconds * 1_000, MAX_BACKOFF_MS);
    }

    const date = Date.parse(retryAfter);
    if (Number.isFinite(date)) {
      return Math.max(0, Math.min(date - Date.now(), MAX_BACKOFF_MS));
    }
  }

  return Math.min(500 * 2 ** Math.max(0, attempt - 1), MAX_BACKOFF_MS);
}

async function readJson(path, validate) {
  let lastTransientReason = 'UNKNOWN';

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${base}/${path}`, {
        headers: { Accept: 'application/json', 'cache-control': 'no-cache' },
        redirect: 'error',
        signal: controller.signal,
      });

      if (response.status === 429 || response.status >= 500) {
        lastTransientReason = `HTTP_${response.status}`;
        if (attempt < MAX_ATTEMPTS) {
          await sleep(retryDelay(response, attempt));
          continue;
        }
        throw new Error(lastTransientReason);
      }

      if (!response.ok) {
        throw new Error(`HTTP_${response.status}`);
      }

      const raw = await response.text();
      if (Buffer.byteLength(raw) > 2_000_000) throw new Error('RESPONSE_TOO_LARGE');

      let value;
      try {
        value = JSON.parse(raw);
      } catch {
        throw new Error('INVALID_JSON');
      }
      if (!validate(value)) throw new Error('INVALID_RESPONSE_CONTRACT');
      return value;
    } catch (error) {
      const reason = error instanceof Error ? error.message : 'UNKNOWN';
      const isNetworkTransient =
        error instanceof TypeError ||
        error?.name === 'AbortError' ||
        reason === 'fetch failed' ||
        reason === 'This operation was aborted';
      const isHttpTransient = /^HTTP_(429|5\d\d)$/.test(reason);

      if ((isNetworkTransient || isHttpTransient) && attempt < MAX_ATTEMPTS) {
        lastTransientReason = reason;
        await sleep(retryDelay(null, attempt));
        continue;
      }

      throw new Error(`GT_COMMERCE_RELEASE_BLOCKED:${path}:${reason}`);
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new Error(`GT_COMMERCE_RELEASE_BLOCKED:${path}:${lastTransientReason}`);
}

const products = await readJson('products?per_page=1', Array.isArray);
await readJson('products/categories?per_page=1&hide_empty=true', Array.isArray);
const cart = await readJson(
  'cart',
  (value) =>
    value !== null &&
    typeof value === 'object' &&
    Array.isArray(value.items) &&
    value.totals !== null &&
    typeof value.totals === 'object',
);

console.log(
  `GT_COMMERCE_RELEASE_PROBE=PASS host=${parsedBase.hostname} ` +
    `productsReturned=${products.length} cartItems=${cart.items.length}`,
);
