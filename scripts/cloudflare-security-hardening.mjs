#!/usr/bin/env node

import { writeFile } from 'node:fs/promises';

const API_BASE = 'https://api.cloudflare.com/client/v4';
const PHASE = 'http_request_firewall_custom';
const token = process.env.CLOUDFLARE_API_TOKEN;
const zoneName = process.env.GARHY_CLOUDFLARE_ZONE || 'garhy.ai';
const apply = process.argv.includes('--apply');
const evidenceArg = process.argv.find((value) => value.startsWith('--evidence='));
const evidencePath =
  evidenceArg?.slice('--evidence='.length) || '/tmp/garhy-cloudflare-waf-evidence.json';

if (!token) throw new Error('GARHY_CLOUDFLARE_TOKEN_MISSING');

const MANAGED_RULES = [
  {
    ref: 'garhy_block_sensitive_source_probes_v1',
    description: 'GARHY: block sensitive source and upload probes',
    action: 'block',
    expression:
      '(lower(http.request.uri.path) contains "/.env" or lower(http.request.uri.path) contains "/.git" or lower(http.request.uri.path) contains "/.svn" or lower(http.request.uri.path) eq "/wp-config.php" or lower(http.request.uri.path) eq "/wp-config.php.bak" or lower(http.request.uri.path) eq "/.htaccess" or (starts_with(lower(http.request.uri.path), "/wp-content/uploads/") and lower(http.request.uri.path.extension) in {"php" "php3" "php4" "php5" "php7" "php8" "phtml" "phar"}))',
  },
  {
    ref: 'garhy_block_unused_xmlrpc_v1',
    description: 'GARHY: block unused WordPress XML-RPC',
    action: 'block',
    expression: 'lower(http.request.uri.path) eq "/xmlrpc.php"',
  },
  {
    ref: 'garhy_challenge_wordpress_admin_writes_v1',
    description: 'GARHY: challenge unverified WordPress admin writes',
    action: 'managed_challenge',
    expression:
      '(not cf.client.bot and http.request.method in {"POST" "PUT" "PATCH" "DELETE"} and (lower(http.request.uri.path) eq "/wp-login.php" or (starts_with(lower(http.request.uri.path), "/wp-admin/") and lower(http.request.uri.path) ne "/wp-admin/admin-ajax.php" and lower(http.request.uri.path) ne "/wp-admin/admin-post.php")))',
  },
  {
    ref: 'garhy_challenge_obvious_browser_automation_v1',
    description: 'GARHY: challenge obvious unverified browser automation',
    action: 'managed_challenge',
    expression:
      '(not cf.client.bot and not starts_with(lower(http.request.uri.path), "/api/") and not starts_with(lower(http.request.uri.path), "/wp-json/") and not starts_with(lower(http.request.uri.path), "/wc-api/") and lower(http.request.uri.path) ne "/wp-admin/admin-ajax.php" and lower(http.request.uri.path) ne "/wp-admin/admin-post.php" and lower(http.request.uri.path) ne "/wp-cron.php" and not (lower(http.request.uri.query) contains "wc-ajax=") and not (lower(http.request.uri.query) contains "wc-api=") and (http.user_agent eq "" or lower(http.user_agent) contains "curl/" or lower(http.user_agent) contains "wget/" or lower(http.user_agent) contains "python-requests" or lower(http.user_agent) contains "scrapy"))',
  },
];

async function cloudflare(path, { method = 'GET', body, allow404 = false } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  if (allow404 && response.status === 404) return null;
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || payload.success !== true) {
    const details = JSON.stringify(payload.errors || payload.messages || payload);
    throw new Error(`GARHY_CLOUDFLARE_HTTP_${response.status}:${path}:${details}`);
  }
  return payload.result;
}

function normalizeRule(rule) {
  return {
    id: rule.id,
    ref: rule.ref || null,
    description: rule.description || '',
    action: rule.action,
    expression: rule.expression,
    enabled: rule.enabled !== false,
  };
}

const zones = await cloudflare(`/zones?name=${encodeURIComponent(zoneName)}&per_page=50`);
if (zones.length !== 1 || zones[0].name !== zoneName || zones[0].status !== 'active') {
  throw new Error(`GARHY_CLOUDFLARE_ZONE_INVALID:${zones.length}`);
}
const zone = zones[0];

let entrypoint = await cloudflare(`/zones/${zone.id}/rulesets/phases/${PHASE}/entrypoint`, {
  allow404: true,
});

if (!entrypoint && apply) {
  entrypoint = await cloudflare(`/zones/${zone.id}/rulesets`, {
    method: 'POST',
    body: {
      name: 'GARHY TECH zone custom firewall',
      description: 'GARHY TECH narrowly scoped storefront and WordPress edge protection.',
      kind: 'zone',
      phase: PHASE,
      rules: [],
    },
  });
}

const changes = [];
const conflicts = [];

if (entrypoint) {
  for (const desired of MANAGED_RULES) {
    const existing = (entrypoint.rules || []).find(
      (rule) => rule.ref === desired.ref || rule.description === desired.description,
    );

    if (!existing) {
      changes.push({ type: 'create', desired });
      continue;
    }

    const normalized = normalizeRule(existing);
    const same =
      normalized.ref === desired.ref &&
      normalized.description === desired.description &&
      normalized.action === desired.action &&
      normalized.expression === desired.expression &&
      normalized.enabled === true;

    if (!same) changes.push({ type: 'update', id: existing.id, desired, previous: normalized });
  }
}

if (apply) {
  if (!entrypoint) throw new Error('GARHY_CLOUDFLARE_ENTRYPOINT_CREATE_FAILED');

  for (const change of changes) {
    const body = { ...change.desired, enabled: true };
    if (change.type === 'create') {
      await cloudflare(`/zones/${zone.id}/rulesets/${entrypoint.id}/rules`, {
        method: 'POST',
        body,
      });
    } else {
      await cloudflare(`/zones/${zone.id}/rulesets/${entrypoint.id}/rules/${change.id}`, {
        method: 'PATCH',
        body,
      });
    }
  }

  entrypoint = await cloudflare(`/zones/${zone.id}/rulesets/phases/${PHASE}/entrypoint`);
}

const liveRules = (entrypoint?.rules || []).map(normalizeRule);
for (const desired of MANAGED_RULES) {
  const live = liveRules.find((rule) => rule.ref === desired.ref);
  if (
    !live ||
    live.description !== desired.description ||
    live.action !== desired.action ||
    live.expression !== desired.expression ||
    live.enabled !== true
  ) {
    conflicts.push({ desired, live: live || null });
  }
}

if (apply && conflicts.length) {
  throw new Error(`GARHY_CLOUDFLARE_WAF_VERIFY_FAILED:${JSON.stringify(conflicts)}`);
}

const evidence = {
  schemaVersion: 1,
  checkedAt: new Date().toISOString(),
  applyRequested: apply,
  zone: { id: zone.id, name: zone.name, status: zone.status },
  phase: PHASE,
  rulesetId: entrypoint?.id || null,
  intendedRuleCount: MANAGED_RULES.length,
  managedRules: MANAGED_RULES,
  liveManagedRules: liveRules.filter((rule) => rule.ref?.startsWith('garhy_')),
  plannedChanges: changes.map(({ type, id, desired }) => ({
    type,
    id: id || null,
    ref: desired.ref,
  })),
  verified: entrypoint !== null && conflicts.length === 0,
  dnsMutationPerformed: false,
  botFightModeMutationPerformed: false,
};

await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');

if (!apply) {
  console.log(
    `GARHY_CLOUDFLARE_WAF_AUDIT=${evidence.verified ? 'PASS' : 'DRIFT'} zone=${zoneName} planned=${changes.length}`,
  );
} else {
  console.log(
    `GARHY_CLOUDFLARE_WAF_APPLY=PASS zone=${zoneName} rules=${MANAGED_RULES.length} changed=${changes.length}`,
  );
}
