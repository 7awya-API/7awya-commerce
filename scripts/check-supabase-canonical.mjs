#!/usr/bin/env node
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function projectRefFromSupabaseUrl(value) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password || url.port) return null;
    const suffix = '.supabase.co';
    if (!url.hostname.endsWith(suffix)) return null;
    const ref = url.hostname.slice(0, -suffix.length);
    return /^[a-z0-9]{20}$/.test(ref) ? ref : null;
  } catch {
    return null;
  }
}

export function assessAlignment({ canonicalRef, canonicalUrl, storefrontUrl, publishableKeyConfigured }) {
  const reasons = [];
  const canonicalUrlRef = projectRefFromSupabaseUrl(canonicalUrl);
  const storefrontRef = projectRefFromSupabaseUrl(storefrontUrl);

  if (!canonicalRef || !/^[a-z0-9]{20}$/.test(canonicalRef)) reasons.push('canonical_project_reference_invalid');
  if (!canonicalUrlRef || canonicalUrlRef !== canonicalRef) reasons.push('canonical_document_url_reference_mismatch');
  if (!storefrontRef) reasons.push('storefront_supabase_url_invalid');
  else if (storefrontRef !== canonicalRef) reasons.push('storefront_project_does_not_match_canonical');
  if (publishableKeyConfigured !== true) reasons.push('storefront_publishable_key_missing_or_invalid');

  return {
    status: reasons.length === 0 ? 'aligned' : 'blocked',
    canonicalProjectRef: canonicalRef || null,
    storefrontProjectRef: storefrontRef,
    sourceAlignment: storefrontRef !== null && storefrontRef === canonicalRef,
    publishableKeyConfigured: publishableKeyConfigured === true,
    blockingReasons: reasons,
    credentialValuesIncluded: false,
  };
}

async function inspectRepository() {
  const [doc, source] = await Promise.all([
    readFile(path.join(root, 'docs/integrations/SUPABASE.md'), 'utf8'),
    readFile(path.join(root, 'apps/storefront/src/integrations/supabase/public-config.ts'), 'utf8'),
  ]);

  const canonicalRefLine = doc.split(/\r?\n/).find((line) => line.includes('Canonical project reference:'));
  const canonicalUrlLine = doc.split(/\r?\n/).find((line) => line.includes('Canonical API URL:'));
  const configUrlLine = source.split(/\r?\n/).find((line) => line.includes('GT_SUPABASE_URL'));
  const keyLine = source.split(/\r?\n/).find((line) => line.includes('GT_SUPABASE_PUBLISHABLE_KEY'));
  const inlineValue = (line) => line?.split('`')[1] ?? null;

  const canonicalRef = inlineValue(canonicalRefLine);
  const canonicalUrl = inlineValue(canonicalUrlLine);
  const storefrontUrl = configUrlLine?.split('"')[1] ?? null;
  const publishableKey = keyLine?.split('"')[1] ?? null;

  return assessAlignment({
    canonicalRef,
    canonicalUrl,
    storefrontUrl,
    publishableKeyConfigured: typeof publishableKey === 'string' && publishableKey.startsWith('sb_publishable_'),
  });
}

function selfTest() {
  const refA = 'abcdefghij1234567890';
  const refB = 'zyxwvutsrq0987654321';
  const aligned = assessAlignment({
    canonicalRef: refA,
    canonicalUrl: 'https://' + refA + '.supabase.co',
    storefrontUrl: 'https://' + refA + '.supabase.co',
    publishableKeyConfigured: true,
  });
  assert.equal(aligned.status, 'aligned');

  const drifted = assessAlignment({
    canonicalRef: refA,
    canonicalUrl: 'https://' + refA + '.supabase.co',
    storefrontUrl: 'https://' + refB + '.supabase.co',
    publishableKeyConfigured: true,
  });
  assert.equal(drifted.status, 'blocked');
  assert.ok(drifted.blockingReasons.includes('storefront_project_does_not_match_canonical'));
  assert.equal(drifted.credentialValuesIncluded, false);

  const invalid = assessAlignment({
    canonicalRef: refA,
    canonicalUrl: 'http://not-a-supabase-host',
    storefrontUrl: 'https://example.com',
    publishableKeyConfigured: false,
  });
  assert.equal(invalid.status, 'blocked');
  assert.ok(invalid.blockingReasons.includes('canonical_document_url_reference_mismatch'));
  assert.ok(invalid.blockingReasons.includes('storefront_supabase_url_invalid'));
}

if (process.argv.includes('--self-test')) {
  selfTest();
  console.log('Supabase canonical drift guard self-test: PASS');
} else {
  const report = await inspectRepository();
  if (process.argv.includes('--json')) console.log(JSON.stringify(report, null, 2));
  else {
    console.log('Supabase canonical alignment: ' + report.status.toUpperCase());
    console.log('Canonical project: ' + (report.canonicalProjectRef ?? 'missing'));
    console.log('Storefront project: ' + (report.storefrontProjectRef ?? 'invalid/missing'));
    for (const reason of report.blockingReasons) console.error('BLOCK: ' + reason);
    console.log('Credential values: not displayed');
  }
  if (process.argv.includes('--strict') && report.status !== 'aligned') process.exitCode = 1;
}
