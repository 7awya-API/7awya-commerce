#!/usr/bin/env node

const token = process.env.VERCEL_TOKEN?.trim();
const projectId = process.env.VERCEL_PROJECT_ID?.trim();
const teamId = process.env.VERCEL_TEAM_ID?.trim();

if (!token || !projectId || !teamId) {
  throw new Error('PRODUCTION_COMMERCE_READINESS:REQUIRED_ENV_MISSING');
}

const API = 'https://api.vercel.com';
const managedKeys = new Set(['GT_WORDPRESS_ORIGIN', 'GT_WOOCOMMERCE_STORE_API_BASE']);
const forbiddenHosts = new Set(['garhy.ai', 'www.garhy.ai']);

function targetsOf(env) {
  if (Array.isArray(env?.target)) return env.target;
  if (typeof env?.target === 'string') return [env.target];
  return [];
}

function parseCleanHttps(value, kind) {
  const normalized = String(value ?? '').trim();
  if (!normalized) return null;

  let parsed;
  try {
    parsed = new URL(normalized);
  } catch {
    return null;
  }

  if (
    parsed.protocol !== 'https:' ||
    parsed.username ||
    parsed.password ||
    parsed.search ||
    parsed.hash ||
    forbiddenHosts.has(parsed.hostname.toLowerCase())
  ) {
    return null;
  }

  if (kind === 'origin' && parsed.pathname !== '/' && parsed.pathname !== '') return null;
  return parsed.toString().replace(/\/$/, '');
}

async function api(path) {
  const response = await fetch(`${API}${path}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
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

async function decryptedValue(env) {
  if (!env?.id) return '';
  const detail = await api(
    `/v1/projects/${encodeURIComponent(projectId)}/env/${encodeURIComponent(env.id)}?teamId=${encodeURIComponent(teamId)}`,
  );
  return typeof detail?.value === 'string' ? detail.value : '';
}

async function productionValue(key, kind) {
  const candidates = productionEntries.filter((env) => env.key === key);
  for (const env of candidates) {
    const parsed = parseCleanHttps(await decryptedValue(env), kind);
    if (parsed) return parsed;
  }
  return null;
}

const productionOrigin = await productionValue('GT_WORDPRESS_ORIGIN', 'origin');
const productionStoreBase = await productionValue('GT_WOOCOMMERCE_STORE_API_BASE', 'api');

if (!productionOrigin && !productionStoreBase) {
  throw new Error('PRODUCTION_COMMERCE_READINESS:NO_VALID_PRODUCTION_WOOCOMMERCE_ENDPOINT');
}

if (productionOrigin) process.env.GT_WORDPRESS_ORIGIN = productionOrigin;
if (productionStoreBase) process.env.GT_WOOCOMMERCE_STORE_API_BASE = productionStoreBase;

await import('../verify-storefront-commerce.mjs');

const source = productionStoreBase ? 'explicit-store-api' : 'derived-from-wordpress-origin';
console.log(`PRODUCTION_COMMERCE_READINESS=PASS source=${source}`);
