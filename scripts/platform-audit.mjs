#!/usr/bin/env node

import { readFile, readdir, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import path from 'node:path';

const ROOT = process.cwd();
const INVENTORY_PATH = 'infrastructure/platform/resource-inventory.json';
const ENV_CONTRACT_PATH = 'infrastructure/platform/environment-contract.json';
const REGISTRY_PATH = 'apps/storefront/src/lib/platform-projects.ts';
const ALLOWED_CLASSIFICATIONS = new Set(['CANONICAL', 'ROLLBACK', 'MANAGED', 'TEMP_QA', 'DELETE']);
const TEMP_CLASSIFICATIONS = new Set(['ROLLBACK', 'TEMP_QA']);
const SECRET_SCOPES = new Set(['server-secret', 'ci-only', 'wordpress', 'automation']);

const args = new Set(process.argv.slice(2));
const requireVercel = args.has('--require-vercel-live');
const requireCloudflare = args.has('--require-cloudflare-live');
const releaseMode = args.has('--release');
const manifestIndex = process.argv.indexOf('--manifest');
const manifestPath = manifestIndex === -1 ? null : process.argv[manifestIndex + 1];

const failures = [];
const blocked = [];
const notes = [];

function fail(message) {
  failures.push(message);
}

function block(message) {
  blocked.push(message);
}

function assert(condition, message) {
  if (!condition) fail(message);
}

async function json(relative) {
  return JSON.parse(await readFile(path.join(ROOT, relative), 'utf8'));
}

function uniqueBy(items, key, label) {
  const seen = new Set();
  for (const item of items) {
    const value = item[key];
    if (seen.has(value)) fail(`duplicate ${label}: ${value}`);
    seen.add(value);
  }
}

async function auditRegistry() {
  const source = await readFile(path.join(ROOT, REGISTRY_PATH), 'utf8');
  assert(!source.includes('vercel.app'), 'Project Registry must not expose vercel.app aliases');
  assert(!/al-ra3d/i.test(source), 'Al-Ra3d must not exist in the Project Registry');

  const slugs = [...source.matchAll(/\bslug:\s*"([^"]+)"/g)].map((match) => match[1]);
  assert(slugs.length >= 3, 'Project Registry must contain the canonical GARHY project set');
  assert(new Set(slugs).size === slugs.length, 'Project Registry contains duplicate slugs');

  for (const field of [
    'slug',
    'name',
    'category',
    'icon',
    'status',
    'visibility',
    'description',
    'canonicalPath',
    'technologies',
    'codeOwner',
    'deploymentOwner',
    'dataOwner',
  ]) {
    assert(source.includes(`${field}:`), `Project Registry missing required field ${field}`);
  }

  const canonicalPaths = [...source.matchAll(/\bcanonicalPath:\s*"([^"]+)"/g)].map(
    (match) => match[1],
  );
  for (const value of canonicalPaths) {
    assert(value.startsWith('/'), `Project canonicalPath must be same-origin: ${value}`);
    assert(!value.startsWith('//'), `Project canonicalPath is protocol-relative: ${value}`);
  }
}

async function auditPublicSourceAliases() {
  const root = path.join(ROOT, 'apps/storefront/src');
  const stack = [root];
  while (stack.length) {
    const current = stack.pop();
    for (const entry of await readdir(current, { withFileTypes: true })) {
      const absolute = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(absolute);
        continue;
      }
      if (!entry.isFile() || !/\.(?:ts|tsx|js|jsx|json|css|html)$/.test(entry.name)) continue;
      const content = await readFile(absolute, 'utf8');
      if (/https?:\/\/[^\s"'`]+\.vercel\.app/i.test(content)) {
        fail(`public storefront source contains provider alias: ${path.relative(ROOT, absolute)}`);
      }
    }
  }
}

async function auditEnvironmentContract(contract) {
  assert(contract.schemaVersion >= 2, 'Environment Contract schemaVersion must be >= 2');
  const allowedScopes = new Set(contract.policy?.allowedScopes || []);
  assert(allowedScopes.size > 0, 'Environment Contract allowedScopes is empty');
  uniqueBy(contract.variables || [], 'name', 'environment variable');

  for (const variable of contract.variables || []) {
    for (const field of ['name', 'owner', 'runtime', 'scope', 'visibility', 'description']) {
      assert(
        variable[field] !== undefined && variable[field] !== '',
        `env ${variable.name || '<unknown>'} missing ${field}`,
      );
    }
    assert(typeof variable.required === 'boolean', `env ${variable.name} required must be boolean`);
    assert(
      allowedScopes.has(variable.scope),
      `env ${variable.name} uses unknown scope ${variable.scope}`,
    );
    assert(
      Array.isArray(variable.environments) && variable.environments.length > 0,
      `env ${variable.name} missing environments`,
    );

    if (variable.name.startsWith('VITE_')) {
      assert(
        variable.scope === 'browser-public',
        `browser variable ${variable.name} must use browser-public scope`,
      );
      assert(
        variable.visibility !== 'secret',
        `browser variable ${variable.name} cannot be secret`,
      );
      assert(
        !/(SERVICE|SECRET|PRIVATE|TOKEN)/i.test(variable.name),
        `browser variable name looks secret-bearing: ${variable.name}`,
      );
    }
    if (variable.visibility === 'secret') {
      assert(
        SECRET_SCOPES.has(variable.scope),
        `secret env ${variable.name} uses unsafe scope ${variable.scope}`,
      );
      assert(
        !variable.name.startsWith('VITE_'),
        `secret env ${variable.name} cannot use VITE_ prefix`,
      );
    }
  }
}

async function auditInventory(inventory) {
  assert(inventory.schemaVersion >= 2, 'Resource Inventory schemaVersion must be >= 2');
  assert(inventory.canonicalDomain === 'garhy.ai', 'Canonical domain must be garhy.ai');
  assert(
    inventory.canonicalRepository === 'garhy-tech-hq/gt-marketplace-wordpress',
    'Canonical repository mismatch',
  );

  const projects = inventory.vercel?.projects || [];
  uniqueBy(projects, 'id', 'Vercel project id');
  uniqueBy(projects, 'name', 'Vercel project name');
  assert(
    projects.filter((project) => project.classification === 'CANONICAL').length === 1,
    'Exactly one canonical Vercel project is required',
  );

  for (const project of projects) {
    assert(
      ALLOWED_CLASSIFICATIONS.has(project.classification),
      `Unknown Vercel classification ${project.classification}`,
    );
    assert(project.role, `Vercel project ${project.name} missing role`);
    assert(project.status, `Vercel project ${project.name} missing status`);
    if (TEMP_CLASSIFICATIONS.has(project.classification)) {
      for (const field of ['owner', 'purpose', 'createdAt', 'removalCondition']) {
        assert(
          project[field],
          `${project.classification} project ${project.name} missing ${field}`,
        );
      }
    }
  }

  const supabase = inventory.supabase?.projects || [];
  uniqueBy(supabase, 'id', 'Supabase project id');
  uniqueBy(supabase, 'name', 'Supabase project name');
  assert(
    supabase.some((project) => project.id === 'mtbnoqqfhpplpgzzgnth'),
    'GT-Marketplace Supabase project missing',
  );
  assert(
    supabase.some((project) => project.id === 'zuvcvsrmrhgybgwkuvfo'),
    'Mostafa-Amira Supabase project missing',
  );
}

async function fetchJson(url, token, provider) {
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error(`${provider} HTTP ${response.status}`);
  return response.json();
}

async function auditVercelLive(inventory) {
  const token = process.env.VERCEL_TOKEN;
  if (!token) {
    if (requireVercel || releaseMode) block('VERCEL_TOKEN unavailable for live inventory');
    return null;
  }

  const teamId = inventory.vercel.teamId;
  let payload;
  try {
    payload = await fetchJson(
      `https://api.vercel.com/v9/projects?teamId=${encodeURIComponent(teamId)}&limit=100`,
      token,
      'Vercel',
    );
  } catch (error) {
    block(`Vercel live inventory unavailable: ${error.message}`);
    return null;
  }

  const expectedById = new Map(inventory.vercel.projects.map((project) => [project.id, project]));
  const live = payload.projects || [];
  const untracked = [];

  for (const project of live) {
    const expected = expectedById.get(project.id);
    if (!expected) {
      untracked.push(project);
      continue;
    }
    assert(
      expected.name === project.name,
      `Vercel identity drift for ${project.id}: ${project.name}`,
    );
    if (expected.classification === 'DELETE') {
      fail(`authorized DELETE Vercel project still exists: ${project.name} (${project.id})`);
    }
  }

  for (const expected of inventory.vercel.projects) {
    const exists = live.some((project) => project.id === expected.id);
    if (expected.classification !== 'DELETE' && !exists) {
      fail(`tracked Vercel project is missing: ${expected.name} (${expected.id})`);
    }
  }

  if (untracked.length) {
    notes.push(
      `Vercel team has ${untracked.length} project(s) outside this scoped platform inventory; they are not treated as storefront drift`,
    );
  }
  notes.push(
    `Vercel scoped inventory checked: ${expectedById.size} tracked project(s) across ${live.length} team project(s)`,
  );
  return live;
}

async function auditCloudflareLive(inventory) {
  const token = process.env.CLOUDFLARE_API_TOKEN;
  if (!token) {
    if (requireCloudflare || releaseMode)
      block('CLOUDFLARE_API_TOKEN unavailable for live zone audit');
    return null;
  }

  let zones;
  try {
    zones = await fetchJson(
      `https://api.cloudflare.com/client/v4/zones?name=${encodeURIComponent(inventory.cloudflare.canonicalZone)}`,
      token,
      'Cloudflare',
    );
  } catch (error) {
    block(`Cloudflare zone inventory unavailable: ${error.message}`);
    return null;
  }

  if (!zones.success) {
    block('Cloudflare API returned success=false for zone inventory');
    return null;
  }
  const matches = zones.result || [];
  assert(
    matches.length === 1,
    `Expected exactly one Cloudflare garhy.ai zone, got ${matches.length}`,
  );
  if (matches.length !== 1) return null;

  const zone = matches[0];
  assert(
    zone.name === inventory.cloudflare.canonicalZone,
    `Cloudflare zone mismatch: ${zone.name}`,
  );
  assert(zone.status === 'active', `Cloudflare zone is not active: ${zone.status}`);

  let dns;
  try {
    dns = await fetchJson(
      `https://api.cloudflare.com/client/v4/zones/${zone.id}/dns_records?per_page=500`,
      token,
      'Cloudflare',
    );
  } catch (error) {
    block(`Cloudflare DNS inventory unavailable: ${error.message}`);
    return null;
  }
  const records = dns.result || [];
  const names = new Set(records.map((record) => record.name));
  const types = new Set(records.map((record) => record.type));
  assert(names.has('garhy.ai'), 'Cloudflare DNS missing apex garhy.ai record');
  assert(names.has('www.garhy.ai'), 'Cloudflare DNS missing www.garhy.ai record');
  if (types.has('MX')) notes.push('Cloudflare DNS: MX records present');
  else block('Cloudflare DNS has no MX records; mail preservation cannot be verified');
  if (names.has('_dmarc.garhy.ai')) notes.push('Cloudflare DNS: DMARC record name present');
  else block('Cloudflare DNS missing _dmarc.garhy.ai record');

  notes.push(`Cloudflare live inventory checked: ${records.length} DNS records`);
  return { zone, records };
}

function gitSha() {
  if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA;
  try {
    return execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  } catch {
    return 'unknown';
  }
}

async function emitManifest(inventory, contract, liveVercel, liveCloudflare) {
  if (!manifestPath) return;
  const packageJson = await json('package.json');
  const storefront = await json('apps/storefront/package.json');
  const manifest = {
    schemaVersion: 1,
    releaseId: process.env.GARHY_RELEASE_ID || `garhy-${gitSha().slice(0, 12)}`,
    gitSha: gitSha(),
    buildTimestamp: new Date().toISOString(),
    repository: inventory.canonicalRepository,
    domain: inventory.canonicalDomain,
    vercel: {
      teamId: inventory.vercel.teamId,
      projectId: process.env.GARHY_VERCEL_PROJECT_ID || 'prj_F4A5JOuIRx8b4wpezcnrayTE03jB',
      deploymentId: process.env.GARHY_VERCEL_DEPLOYMENT_ID || null,
      liveInventoryCount: liveVercel?.length ?? null,
    },
    database: {
      migrationVersion:
        process.env.GARHY_DB_MIGRATION_VERSION || 'no-production-migration-in-this-rc',
      supabaseProjectRefs: inventory.supabase.projects.map((project) => project.id),
    },
    versions: {
      repository: packageJson.version,
      storefront: storefront.version || 'private-unversioned',
      invite: 'mostafa-amira-2026-import-parity',
      registry: 1,
      environmentContract: contract.schemaVersion,
      resourceInventory: inventory.schemaVersion,
    },
    evidence: {
      ciShaRequired: true,
      securityRequired: true,
      browserRequired: true,
      accessibilityRequired: true,
      performanceRequired: true,
      cloudflareControlPlaneChecked: Boolean(liveCloudflare),
    },
  };
  await writeFile(
    path.resolve(ROOT, manifestPath),
    `${JSON.stringify(manifest, null, 2)}\n`,
    'utf8',
  );
  notes.push(`Release manifest written: ${manifestPath}`);
}

const inventory = await json(INVENTORY_PATH);
const contract = await json(ENV_CONTRACT_PATH);
await auditInventory(inventory);
await auditEnvironmentContract(contract);
await auditRegistry();
await auditPublicSourceAliases();
const liveVercel = await auditVercelLive(inventory);
const liveCloudflare = await auditCloudflareLive(inventory);
await emitManifest(inventory, contract, liveVercel, liveCloudflare);

for (const note of notes) console.log(`NOTE: ${note}`);
for (const issue of blocked) console.error(`BLOCKED: ${issue}`);
for (const issue of failures) console.error(`FAIL: ${issue}`);

if (failures.length) {
  console.error(`PLATFORM_AUDIT=FAIL failures=${failures.length} blocked=${blocked.length}`);
  process.exit(1);
}
if (blocked.length) {
  console.error(`PLATFORM_AUDIT=BLOCKED blocked=${blocked.length}`);
  process.exit(releaseMode ? 2 : 0);
}
console.log('PLATFORM_AUDIT=PASS');
