import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const ledgerPath = path.join(root, 'config', 'github-organization-migration.json');
const ledger = JSON.parse(fs.readFileSync(ledgerPath, 'utf8'));

const fail = (message) => {
  console.error(`GITHUB ORG MIGRATION FAIL: ${message}`);
  process.exitCode = 1;
};

const canonicalOrg = 'garhy-tech-hq';
const expectedRepositories = new Set([
  'gt-marketplace-wordpress',
  'garhy-gpt-oss-cloud',
  'garhy-tech-telegram-n8n',
  '-GT--MOSTAFA-AMIRA-WEDDING',
  'garhy-invite-mohamed-a-2026',
  'bank-transfer-card',
  'islam-khaled-lawyer-site',
  'ahmed-attia-bank-transfer-card',
]);

if (ledger.schemaVersion !== 1) fail('schemaVersion must remain 1 until an explicit migration.');
if (ledger.status !== 'LOCKED_FOR_MIGRATION')
  fail('ledger status must remain LOCKED_FOR_MIGRATION.');
if (ledger.canonicalOrganization !== canonicalOrg) fail('canonical organization drifted.');
if (ledger.zeroFalsePass !== true) fail('zeroFalsePass must remain enabled.');

if (ledger.inventory?.totalRepositories !== 8)
  fail('accessible repository inventory must contain 8 repositories.');
if (ledger.inventory?.alreadyCanonicalOwner !== 3)
  fail('canonical-owner baseline must remain 3 until live ownership changes.');
if (ledger.inventory?.pendingOwnerTransfer !== 5)
  fail('pending transfer baseline must remain 5 until live ownership changes.');
if (ledger.inventory?.garhyTech1Repositories !== 0)
  fail('GARHY-TECH-1 must not silently gain canonical repositories.');

if (ledger.connectorCapabilities?.repositoryTransfer !== false) {
  fail('repositoryTransfer capability changed; re-audit and perform an explicit migration update.');
}
if (ledger.connectorCapabilities?.repositoryCreate !== false) {
  fail('repositoryCreate capability changed; re-audit before changing organization state.');
}

const repositories = ledger.repositories ?? [];
if (repositories.length !== expectedRepositories.size) fail('repository ledger size drifted.');

for (const repo of repositories) {
  const name = repo.currentFullName?.split('/').slice(1).join('/');
  if (!expectedRepositories.has(name))
    fail(`unexpected or missing repository identity: ${repo.currentFullName}`);
  if (repo.targetFullName !== `${canonicalOrg}/${name}`) fail(`target owner drifted for ${name}`);

  const currentOwner = repo.currentFullName?.split('/')[0];
  if (currentOwner === 'GARHY-TECH-1') fail(`${name} must not use GARHY-TECH-1 as current owner.`);

  if (currentOwner === canonicalOrg) {
    if (repo.ownershipState !== 'CANONICAL_OWNER_PASS')
      fail(`${name} is under canonical owner but ledger is not PASS.`);
  } else {
    if (repo.ownershipState !== 'PENDING_TRANSFER')
      fail(`${name} cannot be marked transferred before GitHub ownership changes.`);
    if (repo.readiness !== 'BLOCKED')
      fail(`${name} contains unresolved transfer gate items and must remain BLOCKED.`);
  }

  if (repo.mainProtected !== false) {
    fail(
      `${name} branch-protection snapshot changed; update the live evidence and ledger explicitly.`,
    );
  }
}

const expectedGitLinkedProjects = new Map([
  ['gt-marketplace-wordpress', 'prj_F4A5JOuIRx8b4wpezcnrayTE03jB'],
  ['garhy-gpt-oss-cloud', 'prj_HU1CuB2UAPwbLqO9FhzQoGKHVRjm'],
  ['garhy-invite-mohamed-a-2026', 'prj_y7Vcmuh2Ar1pTBQv5rpleQkLcXhk'],
]);

for (const [name, projectId] of expectedGitLinkedProjects) {
  const repo = repositories.find((item) => item.currentFullName?.endsWith(`/${name}`));
  if (!repo?.vercel?.gitLinked)
    fail(`${name} must keep its Vercel Git-link migration dependency recorded.`);
  if (repo?.vercel?.projectId !== projectId) fail(`${name} Vercel project mapping drifted.`);
  if (repo?.vercel?.linkedOwner !== 'Garhy-tech')
    fail(`${name} Vercel owner baseline changed; re-audit before transfer.`);
}

if ((ledger.requiredTransferGate?.length ?? 0) < 12)
  fail('transfer gate was weakened below the 12-check baseline.');

const policy = ledger.targetRepositoryPolicy ?? {};
for (const key of [
  'requirePullRequest',
  'blockForcePush',
  'requireStatusChecks',
  'requireSecurityChecks',
  'requireReviewForProductionChanges',
]) {
  if (policy[key] !== true) fail(`target repository policy weakened: ${key}`);
}
if (policy.directMainPush !== false)
  fail('directMainPush must remain disabled in the target policy.');

if (!process.exitCode) {
  console.log('GITHUB ORGANIZATION MIGRATION LEDGER PASS');
  console.log(
    'Validated 8 repositories: 3 canonical-owner, 5 pending transfer, zero false ownership passes.',
  );
}
