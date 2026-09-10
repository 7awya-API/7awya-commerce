#!/usr/bin/env node

const token = process.env.VERCEL_TOKEN?.trim();
const projectId = process.env.VERCEL_PROJECT_ID?.trim();
const teamId = process.env.VERCEL_TEAM_ID?.trim();

if (!token || !projectId || !teamId) {
  throw new Error('PRODUCTION_COMMERCE_READINESS:REQUIRED_ENV_MISSING');
}

const API = 'https://api.vercel.com';
const managedKeys = new Set([
  'SUPABASE_URL',
  'SUPABASE_SERVICE_ROLE_KEY',
  'GT_COMMERCE_CURRENCY',
  'GT_COMMERCE_FIXTURE_MODE',
]);

function targetsOf(env) {
  if (Array.isArray(env?.target)) return env.target;
  if (typeof env?.target === 'string') return [env.target];
  return [];
}

async function api(path) {
  const response = await fetch(`${API}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) {
    throw new Error(`PRODUCTION_COMMERCE_READINESS:VERCEL_HTTP_${response.status}`);
  }
  return response.json();
}

const listing = await api(
  `/v10/projects/${encodeURIComponent(projectId)}/env?teamId=${encodeURIComponent(teamId)}`,
);
const envs = Array.isArray(listing?.envs) ? listing.envs : Array.isArray(listing) ? listing : [];
const productionEntries = envs.filter(
  (env) => managedKeys.has(env?.key) && targetsOf(env).includes('production') && !env.gitBranch,
);

function productionEntry(key) {
  return productionEntries.find((env) => env.key === key);
}

async function decryptedValue(env) {
  if (!env?.id || env.type === 'secret' || env.type === 'sensitive') return '';
  const detail = await api(
    `/v1/projects/${encodeURIComponent(projectId)}/env/${encodeURIComponent(env.id)}?teamId=${encodeURIComponent(teamId)}`,
  );
  return typeof detail?.value === 'string' ? detail.value.trim() : '';
}

async function productionValue(key) {
  const candidates = productionEntries.filter((env) => env.key === key);
  for (const env of candidates) {
    const value = await decryptedValue(env);
    if (value) return value;
  }
  return '';
}

const supabaseUrlValue = await productionValue('SUPABASE_URL');
const serviceRoleEntry = productionEntry('SUPABASE_SERVICE_ROLE_KEY');
const serviceRoleValue = await decryptedValue(serviceRoleEntry);
const currencyValue = await productionValue('GT_COMMERCE_CURRENCY');
const fixtureModeValue = await productionValue('GT_COMMERCE_FIXTURE_MODE');

if (/^(1|true|yes)$/i.test(fixtureModeValue)) {
  throw new Error('PRODUCTION_COMMERCE_READINESS:FIXTURE_MODE_FORBIDDEN_IN_PRODUCTION');
}

if (!supabaseUrlValue || !serviceRoleEntry) {
  throw new Error('PRODUCTION_COMMERCE_READINESS:NO_VALID_NATIVE_COMMERCE_SERVER_CONFIG');
}

if (!['secret', 'sensitive'].includes(serviceRoleEntry.type)) {
  throw new Error('PRODUCTION_COMMERCE_READINESS:SERVICE_ROLE_KEY_MUST_BE_SECRET');
}

let supabaseUrl;
try {
  supabaseUrl = new URL(supabaseUrlValue);
} catch {
  throw new Error('PRODUCTION_COMMERCE_READINESS:INVALID_SUPABASE_URL');
}

if (
  supabaseUrl.protocol !== 'https:' ||
  supabaseUrl.username ||
  supabaseUrl.password ||
  supabaseUrl.search ||
  supabaseUrl.hash ||
  (supabaseUrl.pathname !== '/' && supabaseUrl.pathname !== '')
) {
  throw new Error('PRODUCTION_COMMERCE_READINESS:INVALID_SUPABASE_ORIGIN');
}

const currency = (currencyValue || 'OMR').toUpperCase();
if (!/^[A-Z]{3}$/.test(currency)) {
  throw new Error('PRODUCTION_COMMERCE_READINESS:INVALID_COMMERCE_CURRENCY');
}

if (serviceRoleValue) {
  if (serviceRoleValue.length < 20) {
    throw new Error('PRODUCTION_COMMERCE_READINESS:INVALID_SERVICE_ROLE_CONFIGURATION');
  }
  process.env.SUPABASE_URL = supabaseUrl.toString().replace(/\/$/, '');
  process.env.SUPABASE_SERVICE_ROLE_KEY = serviceRoleValue;
  process.env.GT_COMMERCE_CURRENCY = currency;
  delete process.env.GT_COMMERCE_FIXTURE_MODE;
  await import('../verify-storefront-commerce.mjs');
}

console.log(
  `PRODUCTION_COMMERCE_READINESS=PASS source=garhy-native-supabase currency=${currency} secret=sealed`,
);
