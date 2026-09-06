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

if (ledger.schemaVersion !== 2) fail('schemaVersion must be 2 after the ownership migration.');
if (ledger.status !== 'OWNERSHIP_COMPLETE_HARDENING_PENDING')
  fail('ledger must record ownership complete with hardening pending.');
if (ledger.canonicalOrganization !== canonicalOrg) fail('canonical organization drifted.');
if (ledger.zeroFalsePass !== true) fail('zeroFalsePass must remain enabled.');

if (ledger.inventory?.totalRepositories !== 8)
  fail('accessible repository inventory must contain 8 repositories.');
if (ledger.inventory?.alreadyCanonicalOwner !== 8)
  fail('all 8 repositories must remain under the canonical owner.');
if (ledger.inventory?.pendingOwnerTransfer !== 0)
  fail('pending owner transfers must remain zero after migration completion.');
if (ledger.inventory?.garhyTech1Repositories !== 0)
  fail('GARHY-TECH-1 must not silently gain canonical repositories.');

if (ledger.transferVerification?.verifiedByLiveGitHubRead !== true)
  fail('live GitHub ownership verification must remain recorded.');
if (ledger.transferVerification?.verifiedRepositoryCount !== 8)
  fail('live ownership verification must cover all 8 repositories.');
if (ledger.transferVerification?.allDefaultBranchesMain !== true)
  fail('all verified default branches must remain main.');
if (ledger.transferVerification?.allAdminAccessVerified !== true)
  fail('admin access must remain verified for all 8 repositories.');

const repositories = ledger.repositories ?? [];
if (repositories.length !== expectedRepositories.size) fail('repository ledger size drifted.');

const seen = new Set();
for (const repo of repositories) {
  const prefix = `${canonicalOrg}/`;
  if (!repo.currentFullName?.startsWith(prefix))
    fail(`repository is outside canonical organization: ${repo.currentFullName}`);

  const name = repo.currentFullName.slice(prefix.length);
  if (!expectedRepositories.has(name)) fail(`unexpected repository identity: ${repo.currentFullName}`);
  if (seen.has(name)) fail(`duplicate repository identity: ${name}`);
  seen.add(name);

  if (repo.targetFullName !== `${canonicalOrg}/${name}`) fail(`target owner drifted for ${name}`);
  if (repo.ownershipState !== 'CANONICAL_OWNER_PASS')
    fail(`${name} must remain CANONICAL_OWNER_PASS.`);
  if (repo.defaultBranch !== 'main') fail(`${name} default branch must remain main.`);
  if (repo.adminAccessVerified !== true) fail(`${name} admin access verification is missing.`);
  if (repo.branchProtectionState !== 'PENDING_HARDENING')
    fail(`${name} branch protection must not be falsely marked complete.`);
}

for (const name of expectedRepositories) {
  if (!seen.has(name)) fail(`missing repository identity: ${name}`);
}

const expectedVercelProjects = new Map([
  ['gt-marketplace-wordpress', 'prj_F4A5JOuIRx8b4wpezcnrayTE03jB'],
  ['garhy-gpt-oss-cloud', 'prj_HU1CuB2UAPwbLqO9FhzQoGKHVRjm'],
  ['-GT--MOSTAFA-AMIRA-WEDDING', 'prj_7r5uJUxlMQ6odx99vehYHYBIXJC3'],
  ['garhy-invite-mohamed-a-2026', 'prj_y7Vcmuh2Ar1pTBQv5rpleQkLcXhk'],
  ['bank-transfer-card', 'prj_Y6mgWCmrkhrcAgYVmSueGkBghZyB'],
  ['islam-khaled-lawyer-site', 'prj_Qlqv8Gex7aaW8JYJscpVRcN19vdk'],
  ['ahmed-attia-bank-transfer-card', 'prj_HBzL9Tca6oDQF9apOI5KQQ0ZKfr5'],
]);

for (const [name, projectId] of expectedVercelProjects) {
  const repo = repositories.find((item) => item.currentFullName === `${canonicalOrg}/${name}`);
  if (repo?.vercel?.projectId !== projectId) fail(`${name} Vercel project mapping drifted.`);
}

for (const name of [
  'gt-marketplace-wordpress',
  'garhy-gpt-oss-cloud',
  'garhy-invite-mohamed-a-2026',
]) {
  const repo = repositories.find((item) => item.currentFullName === `${canonicalOrg}/${name}`);
  if (repo?.vercel?.projectReachable !== true)
    fail(`${name} Vercel project reachability must remain recorded.`);
  if (repo?.vercel?.latestDeploymentState !== 'READY')
    fail(`${name} latest Vercel deployment must remain recorded as READY.`);
  if (repo?.vercel?.postTransferGitNamespaceVerification !== 'PENDING_PREVIEW_TRIGGER')
    fail(`${name} must not falsely pass post-transfer Vercel Git namespace verification.`);
}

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

const requiredHardening = new Set([
  'enable-branch-protection-or-rulesets',
  'verify-post-transfer-vercel-preview-trigger-for-three-git-linked-projects',
  'verify-webhooks-and-installed-apps',
  'verify-repository-and-environment-secret-inventory-without-exposing-values',
]);
const recordedHardening = new Set(ledger.remainingHardening ?? []);
for (const item of requiredHardening) {
  if (!recordedHardening.has(item)) fail(`remaining hardening item was silently removed: ${item}`);
}

if (!process.exitCode) {
  console.log('GITHUB ORGANIZATION OWNERSHIP LEDGER PASS');
  console.log(
    'Validated 8 repositories: 8 canonical-owner, 0 pending transfer; hardening remains explicitly tracked.',
  );
}
