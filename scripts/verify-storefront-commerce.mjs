#!/usr/bin/env node

const rawUrl = process.env.SUPABASE_URL?.trim();
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!rawUrl || !serviceRoleKey) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:MISSING_SUPABASE_SERVER_CONFIGURATION');
}

let supabaseUrl;
try {
  supabaseUrl = new URL(rawUrl);
} catch {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:INVALID_SUPABASE_URL');
}

if (
  supabaseUrl.protocol !== 'https:' ||
  supabaseUrl.username ||
  supabaseUrl.password ||
  supabaseUrl.search ||
  supabaseUrl.hash ||
  (supabaseUrl.pathname !== '/' && supabaseUrl.pathname !== '')
) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:SUPABASE_URL_MUST_BE_CLEAN_HTTPS_ORIGIN');
}

if (serviceRoleKey.length < 20) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:INVALID_SUPABASE_SERVICE_ROLE_CONFIGURATION');
}

if (/^(1|true|yes)$/i.test(process.env.GT_COMMERCE_FIXTURE_MODE?.trim() || '')) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:FIXTURE_MODE_FORBIDDEN');
}

const base = supabaseUrl.toString().replace(/\/$/, '');
const controller = new AbortController();
const timeout = setTimeout(() => controller.abort(), 10_000);

let response;
try {
  response = await fetch(`${base}/rest/v1/rpc/garhy_commerce_health`, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
      'Cache-Control': 'no-cache',
    },
    body: '{}',
    cache: 'no-store',
    redirect: 'error',
    signal: controller.signal,
  });
} catch (error) {
  const reason = error?.name === 'AbortError' ? 'TIMEOUT' : 'NETWORK_FAILURE';
  throw new Error(`GT_COMMERCE_RELEASE_BLOCKED:NATIVE_HEALTH_${reason}`);
} finally {
  clearTimeout(timeout);
}

if (!response.ok) {
  throw new Error(`GT_COMMERCE_RELEASE_BLOCKED:NATIVE_HEALTH_HTTP_${response.status}`);
}

const raw = await response.text();
if (Buffer.byteLength(raw) > 100_000) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:NATIVE_HEALTH_RESPONSE_TOO_LARGE');
}

let parsed;
try {
  parsed = JSON.parse(raw);
} catch {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:NATIVE_HEALTH_INVALID_JSON');
}

const health = Array.isArray(parsed) ? parsed[0] : parsed;
const integer = (value) => Number.isInteger(Number(value)) && Number(value) >= 0;

if (
  !health ||
  typeof health !== 'object' ||
  Number(health.schema_version) !== 1 ||
  !integer(health.active_products) ||
  !integer(health.active_categories) ||
  !integer(health.eligible_payment_methods) ||
  !integer(health.shippable_products) ||
  !integer(health.active_shipping_rates)
) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:NATIVE_HEALTH_INVALID_CONTRACT');
}

const activeProducts = Number(health.active_products);
const activeCategories = Number(health.active_categories);
const eligiblePaymentMethods = Number(health.eligible_payment_methods);
const shippableProducts = Number(health.shippable_products);
const activeShippingRates = Number(health.active_shipping_rates);

if (activeProducts < 1) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:NO_ACTIVE_PRODUCTS');
}
if (activeCategories < 1) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:NO_ACTIVE_CATEGORIES');
}
if (eligiblePaymentMethods < 1) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:NO_ELIGIBLE_PAYMENT_METHOD');
}
if (shippableProducts > 0 && activeShippingRates < 1) {
  throw new Error('GT_COMMERCE_RELEASE_BLOCKED:NO_ACTIVE_SHIPPING_RATE');
}

console.log(
  `GT_COMMERCE_RELEASE_PROBE=PASS host=${supabaseUrl.hostname} schema=1 ` +
    `products=${activeProducts} categories=${activeCategories} ` +
    `paymentMethods=${eligiblePaymentMethods} shippableProducts=${shippableProducts} ` +
    `shippingRates=${activeShippingRates}`,
);
