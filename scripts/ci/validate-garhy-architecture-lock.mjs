import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const lockPath = path.join(root, 'config', 'garhy-architecture-lock.json');
const raw = fs.readFileSync(lockPath, 'utf8');
const lock = JSON.parse(raw);

const fail = (message) => {
  console.error(`ARCHITECTURE LOCK FAIL: ${message}`);
  process.exitCode = 1;
};

const expectedHosts = new Set([
  'garhy.tech',
  'www.garhy.tech',
  'app.garhy.tech',
  'id.garhy.tech',
  'api.garhy.tech',
  'garhy.ai',
  'www.garhy.ai',
]);

if (lock.schemaVersion !== 1)
  fail('schemaVersion must remain 1 until an explicit migration updates the validator.');
if (lock.status !== 'LOCKED') fail('status must be LOCKED.');
if (lock.canonicalOrganizationTarget !== 'garhy-tech-hq')
  fail('canonical organization target drifted.');
if (lock.repositoryStrategy !== 'hybrid') fail('repository strategy must remain hybrid.');
if (lock.identity?.canonicalIssuerHost !== 'id.garhy.tech')
  fail('canonical identity issuer must be id.garhy.tech.');

const actualHosts = Object.keys(lock.canonicalSurfaces ?? {});
for (const host of expectedHosts) {
  if (!actualHosts.includes(host)) fail(`missing canonical surface: ${host}`);
}
for (const host of actualHosts) {
  if (!expectedHosts.has(host))
    fail(`unexpected canonical surface added without validator migration: ${host}`);
}

if (lock.canonicalSurfaces?.['garhy.tech']?.role !== 'garhy-tech-corporate-platform-entry') {
  fail('garhy.tech role drifted.');
}
if (lock.canonicalSurfaces?.['app.garhy.tech']?.role !== 'garhy-control-center') {
  fail('app.garhy.tech role drifted.');
}
if (lock.canonicalSurfaces?.['garhy.ai']?.role !== 'garhy-ai') {
  fail('garhy.ai role drifted.');
}
if (lock.canonicalSurfaces?.['garhy.ai']?.owner !== 'GΛRHY Λi') {
  fail('garhy.ai owner must be GΛRHY Λi.');
}

const requiredInvariants = [
  'garhy.tech-and-garhy.ai-must-not-be-duplicate-sites',
  'garhy.ai-must-not-have-marketplace-as-final-owner',
  'one-canonical-control-center',
  'one-canonical-identity-boundary',
  'no-blind-repository-merges',
  'no-destructive-cleanup-with-unknown-gate-items',
  'no-production-pass-without-direct-verification',
];
for (const invariant of requiredInvariants) {
  if (!lock.invariants?.includes(invariant)) fail(`required invariant missing: ${invariant}`);
}

if ((lock.destructiveCleanupGate?.checks?.length ?? 0) < 12) {
  fail('destructive cleanup gate was weakened below the 12-check baseline.');
}

const conflict = lock.migrationExceptions?.find(
  (item) => item.id === 'garhy-ai-marketplace-domain-conflict-20260906',
);
if (!conflict)
  fail('known garhy.ai marketplace domain conflict must remain tracked until explicitly resolved.');

if (!process.exitCode) {
  console.log('ARCHITECTURE LOCK PASS');
  console.log(
    `Validated ${actualHosts.length} canonical surfaces and ${requiredInvariants.length} invariants.`,
  );
}
