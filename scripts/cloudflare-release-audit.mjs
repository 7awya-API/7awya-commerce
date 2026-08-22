#!/usr/bin/env node

import { writeFile } from 'node:fs/promises';

const token = process.env.CLOUDFLARE_API_TOKEN;
const zoneName = process.env.GARHY_CLOUDFLARE_ZONE || 'garhy.ai';
const evidencePath = process.argv[2] || '/tmp/garhy-cloudflare-evidence.json';
const wafPhase = 'http_request_firewall_custom';
const requiredWafRefs = [
  'garhy_block_sensitive_source_probes_v1',
  'garhy_block_unused_xmlrpc_v1',
  'garhy_challenge_wordpress_admin_writes_v1',
  'garhy_challenge_obvious_browser_automation_v1',
];

if (!token) throw new Error('GARHY_CLOUDFLARE_TOKEN_MISSING');

async function api(path, { allow404 = false } = {}) {
  const response = await fetch(`https://api.cloudflare.com/client/v4${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (allow404 && response.status === 404) return null;
  const payload = await response.json();
  if (!response.ok || payload.success !== true) {
    throw new Error(`GARHY_CLOUDFLARE_HTTP_${response.status}:${path}`);
  }
  return payload.result;
}

function fail(message) {
  throw new Error(`GARHY_CLOUDFLARE_AUDIT_FAIL:${message}`);
}

const zones = await api(`/zones?name=${encodeURIComponent(zoneName)}&per_page=50`);
if (zones.length !== 1) fail(`zone-count=${zones.length}`);
const zone = zones[0];
if (zone.name !== zoneName || zone.status !== 'active') {
  fail(`zone-state=${zone.name}:${zone.status}`);
}

const [records, settings, wafEntrypoint] = await Promise.all([
  api(`/zones/${zone.id}/dns_records?per_page=500`),
  api(`/zones/${zone.id}/settings`),
  api(`/zones/${zone.id}/rulesets/phases/${wafPhase}/entrypoint`, { allow404: true }),
]);
const setting = new Map(settings.map((item) => [item.id, item]));

const apex = records.filter((record) => record.name === zoneName);
const www = records.filter((record) => record.name === `www.${zoneName}`);
const mx = records.filter((record) => record.type === 'MX');
const txt = records.filter((record) => record.type === 'TXT');
const caa = records.filter((record) => record.type === 'CAA');
const spf = txt.filter(
  (record) => record.name === zoneName && String(record.content).toLowerCase().includes('v=spf1'),
);
const dmarc = txt.filter(
  (record) =>
    record.name === `_dmarc.${zoneName}` &&
    String(record.content).toLowerCase().includes('v=dmarc1'),
);
const dkim = records.filter(
  (record) =>
    record.name.includes('._domainkey.') && (record.type === 'TXT' || record.type === 'CNAME'),
);

if (!apex.length) fail('missing-apex-dns');
if (!www.length) fail('missing-www-dns');
if (!mx.length) fail('missing-mx');
if (!spf.length) fail('missing-spf');
if (!dmarc.length) fail('missing-dmarc');
if (!dkim.length) fail('missing-dkim');

const ssl = setting.get('ssl')?.value;
const alwaysHttps = setting.get('always_use_https')?.value;
const minimumTls = setting.get('min_tls_version')?.value;
const tls13 = setting.get('tls_1_3')?.value;
const hsts = setting.get('security_header')?.value?.strict_transport_security || null;

if (ssl !== 'strict') fail(`ssl=${ssl ?? 'missing'}`);
if (alwaysHttps !== 'on') fail(`always_use_https=${alwaysHttps ?? 'missing'}`);
if (!['1.2', '1.3'].includes(minimumTls)) fail(`min_tls_version=${minimumTls ?? 'missing'}`);
if (tls13 !== 'on') fail(`tls_1_3=${tls13 ?? 'missing'}`);

if (!wafEntrypoint) fail('missing-custom-waf-entrypoint');
const wafRules = (wafEntrypoint.rules || []).map((rule) => ({
  id: rule.id,
  ref: rule.ref || null,
  description: rule.description || '',
  action: rule.action,
  expression: rule.expression,
  enabled: rule.enabled !== false,
}));
const wafByRef = new Map(wafRules.map((rule) => [rule.ref, rule]));
for (const ref of requiredWafRefs) {
  const rule = wafByRef.get(ref);
  if (!rule) fail(`missing-waf-rule=${ref}`);
  if (!rule.enabled) fail(`disabled-waf-rule=${ref}`);
}
if (wafByRef.get('garhy_block_sensitive_source_probes_v1')?.action !== 'block') {
  fail('sensitive-source-rule-not-block');
}
if (wafByRef.get('garhy_block_unused_xmlrpc_v1')?.action !== 'block') {
  fail('xmlrpc-rule-not-block');
}
for (const ref of [
  'garhy_challenge_wordpress_admin_writes_v1',
  'garhy_challenge_obvious_browser_automation_v1',
]) {
  if (wafByRef.get(ref)?.action !== 'managed_challenge') fail(`challenge-rule-action=${ref}`);
}

const evidence = {
  schemaVersion: 2,
  checkedAt: new Date().toISOString(),
  zone: {
    id: zone.id,
    name: zone.name,
    status: zone.status,
  },
  dns: {
    totalRecords: records.length,
    apex: apex.map(({ id, type, name, content, proxied }) => ({
      id,
      type,
      name,
      content,
      proxied,
    })),
    www: www.map(({ id, type, name, content, proxied }) => ({ id, type, name, content, proxied })),
    mxCount: mx.length,
    spfCount: spf.length,
    dmarcCount: dmarc.length,
    dkimCount: dkim.length,
    caaCount: caa.length,
  },
  tls: {
    ssl,
    alwaysHttps,
    minimumTls,
    tls13,
    hsts,
  },
  waf: {
    phase: wafPhase,
    rulesetId: wafEntrypoint.id,
    requiredRefs: requiredWafRefs,
    rules: requiredWafRefs.map((ref) => wafByRef.get(ref)),
  },
  mail: {
    mx: mx.map(({ name, content, priority }) => ({ name, content, priority })),
    spf: spf.map(({ name, content }) => ({ name, content })),
    dmarc: dmarc.map(({ name, content }) => ({ name, content })),
    dkim: dkim.map(({ type, name, content }) => ({ type, name, content })),
  },
};

await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
console.log(
  `GARHY_CLOUDFLARE_AUDIT=PASS zone=${zoneName} dns=${records.length} waf=${requiredWafRefs.length} mx=${mx.length} dkim=${dkim.length}`,
);
