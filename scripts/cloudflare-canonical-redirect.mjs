#!/usr/bin/env node

import { writeFile } from 'node:fs/promises';

const API_BASE = 'https://api.cloudflare.com/client/v4';
const PHASE = 'http_request_dynamic_redirect';
const token = process.env.CLOUDFLARE_API_TOKEN;
const zoneName = process.env.GARHY_CLOUDFLARE_ZONE || 'garhy.ai';
const apply = process.argv.includes('--apply');
const evidenceArg = process.argv.find((value) => value.startsWith('--evidence='));
const evidencePath =
  evidenceArg?.slice('--evidence='.length) || '/tmp/garhy-cloudflare-redirect-evidence.json';

if (!token) throw new Error('GARHY_CLOUDFLARE_TOKEN_MISSING');

const desiredRule = {
  ref: 'garhy_www_to_apex_308_v1',
  description: 'GARHY: permanently redirect www to canonical apex',
  action: 'redirect',
  expression: `lower(http.host) eq "www.${zoneName}"`,
  action_parameters: {
    from_value: {
      status_code: 308,
      target_url: { expression: `concat("https://${zoneName}", http.request.uri.path)` },
      preserve_query_string: true,
    },
  },
};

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
    action_parameters: rule.action_parameters || null,
    enabled: rule.enabled !== false,
  };
}

function matchesDesired(rule) {
  const fromValue = rule?.action_parameters?.from_value;
  return (
    rule?.ref === desiredRule.ref &&
    rule.description === desiredRule.description &&
    rule.action === desiredRule.action &&
    rule.expression === desiredRule.expression &&
    rule.enabled === true &&
    fromValue?.status_code === desiredRule.action_parameters.from_value.status_code &&
    fromValue?.target_url?.expression ===
      desiredRule.action_parameters.from_value.target_url.expression &&
    fromValue?.preserve_query_string === true
  );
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
      name: 'GARHY TECH canonical redirects',
      description: 'Canonical host redirects only; no DNS mutation.',
      kind: 'zone',
      phase: PHASE,
      rules: [],
    },
  });
}

const existingIndex = (entrypoint?.rules || []).findIndex(
  (rule) => rule.ref === desiredRule.ref || rule.description === desiredRule.description,
);
const existing = existingIndex >= 0 ? entrypoint.rules[existingIndex] : null;
const normalizedExisting = existing ? normalizeRule(existing) : null;
const change =
  matchesDesired(normalizedExisting) && existingIndex === 0
    ? null
    : existing
      ? { type: 'update', id: existing.id }
      : { type: 'create', id: null };

if (apply && change) {
  if (!entrypoint) throw new Error('GARHY_CLOUDFLARE_REDIRECT_ENTRYPOINT_CREATE_FAILED');
  // The canonical-host rule must run before any historic redirect that could
  // otherwise terminate the phase with a 301. Reordering is narrow and does
  // not replace or delete any existing rule.
  const body = { ...desiredRule, enabled: true, position: { before: '' } };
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
  entrypoint = await cloudflare(`/zones/${zone.id}/rulesets/phases/${PHASE}/entrypoint`);
}

const liveRules = (entrypoint?.rules || []).map(normalizeRule);
const liveRule = liveRules.find((rule) => rule.ref === desiredRule.ref);
const verified = matchesDesired(liveRule) && liveRules[0]?.ref === desiredRule.ref;
if (apply && !verified) throw new Error('GARHY_CLOUDFLARE_REDIRECT_VERIFY_FAILED');

const evidence = {
  schemaVersion: 1,
  checkedAt: new Date().toISOString(),
  applyRequested: apply,
  zone: { id: zone.id, name: zone.name, status: zone.status },
  phase: PHASE,
  rulesetId: entrypoint?.id || null,
  desiredRule,
  liveRule: liveRule || null,
  plannedChange: change,
  verified,
  dnsMutationPerformed: false,
  mailRecordMutationPerformed: false,
};

await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');

if (apply) {
  console.log(
    `GARHY_CLOUDFLARE_CANONICAL_REDIRECT=PASS zone=${zoneName} changed=${change ? 1 : 0}`,
  );
} else {
  console.log(
    `GARHY_CLOUDFLARE_CANONICAL_REDIRECT_AUDIT=${verified ? 'PASS' : 'DRIFT'} zone=${zoneName}`,
  );
}
