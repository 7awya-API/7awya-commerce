#!/usr/bin/env node

const token = process.env.VERCEL_TOKEN?.trim();
const projectId = process.env.VERCEL_PROJECT_ID?.trim();
const teamId = process.env.VERCEL_TEAM_ID?.trim();

if (!token || !projectId || !teamId) {
  throw new Error('VERCEL_COMMERCE_ENV_SYNC:REQUIRED_ENV_MISSING');
}

const API = 'https://api.vercel.com';
const managedKeys = new Set([
  'GT_WORDPRESS_ORIGIN',
  'GT_WOOCOMMERCE_STORE_API_BASE',
  'GT_WORDPRESS_API_BASE',
]);
const forbiddenHosts = new Set(['garhy.ai', 'www.garhy.ai']);

function targetsOf(env) {
  if (Array.isArray(env?.target)) return env.target;
  if (typeof env?.target === 'string') return [env.target];
  return [];
}

function normalizeUrlValue(value) {
  let normalized = String(value ?? '').trim();
  if (
    normalized.length >= 2 &&
    ((normalized.startsWith('"') && normalized.endsWith('"')) ||
      (normalized.startsWith("'") && normalized.endsWith("'")))
  ) {
    normalized = normalized.slice(1, -1).trim();
  }
  normalized = normalized.replace(/^https:\\?\/\\?\//i, 'https://');
  return normalized;
}

function parseCleanHttps(value, kind) {
  const normalized = normalizeUrlValue(value);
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

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await response.text();
  let payload = null;
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { raw: text.slice(0, 500) };
    }
  }
  if (!response.ok) {
    throw new Error(`VERCEL_COMMERCE_ENV_SYNC:HTTP_${response.status}:${path}`);
  }
  return payload;
}

const listing = await api(
  `/v10/projects/${encodeURIComponent(projectId)}/env?teamId=${encodeURIComponent(teamId)}`,
);
const envs = Array.isArray(listing?.envs) ? listing.envs : Array.isArray(listing) ? listing : [];

const relevant = envs.filter((env) => managedKeys.has(env?.key));
const productionEntries = relevant.filter((env) => targetsOf(env).includes('production'));
const previewEntries = relevant.filter((env) => targetsOf(env).includes('preview'));

async function decryptedValue(env) {
  if (!env?.id) return '';
  const detail = await api(
    `/v1/projects/${encodeURIComponent(projectId)}/env/${encodeURIComponent(env.id)}?teamId=${encodeURIComponent(teamId)}`,
  );
  return typeof detail?.value === 'string' ? detail.value : '';
}

async function productionValue(key, kind) {
  const candidates = productionEntries.filter((env) => env.key === key);
  // Prefer the unscoped production variable. Git-branch-scoped values are a Preview concept
  // and must not become the source of truth for release configuration.
  candidates.sort((a, b) => Number(Boolean(a.gitBranch)) - Number(Boolean(b.gitBranch)));
  for (const env of candidates) {
    const value = await decryptedValue(env);
    const parsed = parseCleanHttps(value, kind);
    if (parsed) return parsed;
  }
  return null;
}

const productionOrigin = await productionValue('GT_WORDPRESS_ORIGIN', 'origin');
const productionStoreBase = await productionValue('GT_WOOCOMMERCE_STORE_API_BASE', 'api');
const productionApiBase = await productionValue('GT_WORDPRESS_API_BASE', 'api');

const canonicalStoreBase =
  productionStoreBase ||
  (productionOrigin ? `${productionOrigin}/wp-json/wc/store/v1` : null);
const canonicalWordPressApiBase =
  productionApiBase || (productionOrigin ? `${productionOrigin}/wp-json` : null);

if (!canonicalStoreBase) {
  throw new Error('VERCEL_COMMERCE_ENV_SYNC:NO_VALID_PRODUCTION_COMMERCE_ENDPOINT');
}

const desired = new Map([['GT_WOOCOMMERCE_STORE_API_BASE', canonicalStoreBase]]);
if (productionOrigin) desired.set('GT_WORDPRESS_ORIGIN', productionOrigin);
if (canonicalWordPressApiBase) desired.set('GT_WORDPRESS_API_BASE', canonicalWordPressApiBase);

async function patchPreviewEntry(env, value) {
  const body = {
    key: env.key,
    value,
    target: ['preview'],
    type: 'encrypted',
  };
  if (env.gitBranch) body.gitBranch = env.gitBranch;
  await api(
    `/v9/projects/${encodeURIComponent(projectId)}/env/${encodeURIComponent(env.id)}?teamId=${encodeURIComponent(teamId)}`,
    { method: 'PATCH', body: JSON.stringify(body) },
  );
}

async function upsertGenericPreview(key, value) {
  await api(
    `/v10/projects/${encodeURIComponent(projectId)}/env?upsert=true&teamId=${encodeURIComponent(teamId)}`,
    {
      method: 'POST',
      body: JSON.stringify({
        key,
        value,
        target: ['preview'],
        type: 'encrypted',
        comment: 'Synced from validated production commerce endpoint by GARHY release CI',
      }),
    },
  );
}

for (const [key, value] of desired) {
  const entries = previewEntries.filter((env) => env.key === key);
  for (const env of entries) await patchPreviewEntry(env, value);
  await upsertGenericPreview(key, value);
  console.log(
    `VERCEL_COMMERCE_PREVIEW_ENV_SYNC=PASS key=${key} existingPreviewEntries=${entries.length}`,
  );
}

console.log(
  `VERCEL_COMMERCE_PREVIEW_ENV_SYNC=COMPLETE keys=${[...desired.keys()].join(',')} ` +
    `productionOrigin=${productionOrigin ? 'validated' : 'absent'} productionStoreBase=${productionStoreBase ? 'validated' : 'derived'}`,
);
