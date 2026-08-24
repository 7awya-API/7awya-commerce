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

async function readJson(path, validate) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20_000);
  try {
    const response = await fetch(`${base}/${path}`, {
      headers: { Accept: 'application/json', 'cache-control': 'no-cache' },
      redirect: 'error',
      signal: controller.signal,
    });
    if (!response.ok) {
      throw new Error(`HTTP_${response.status}`);
    }
    const raw = await response.text();
    if (Buffer.byteLength(raw) > 2_000_000) throw new Error('RESPONSE_TOO_LARGE');
    const value = JSON.parse(raw);
    if (!validate(value)) throw new Error('INVALID_RESPONSE_CONTRACT');
    return value;
  } catch (error) {
    const reason = error instanceof Error ? error.message : 'UNKNOWN';
    throw new Error(`GT_COMMERCE_RELEASE_BLOCKED:${path}:${reason}`);
  } finally {
    clearTimeout(timeout);
  }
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
