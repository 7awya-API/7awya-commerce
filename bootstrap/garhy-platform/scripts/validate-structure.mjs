import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = process.cwd();
const readJson = (relativePath) => JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
const fail = (message) => {
  console.error(`GARHY PLATFORM BOOTSTRAP FAIL: ${message}`);
  process.exitCode = 1;
};

const boundaries = readJson('config/platform-boundaries.json');

if (boundaries.schemaVersion !== 1) fail('schemaVersion must be 1.');
if (boundaries.status !== 'BOOTSTRAP_READY') fail('bootstrap status drifted.');
if (boundaries.canonicalRepository !== 'garhy-tech-hq/garhy-platform') fail('canonical repository drifted.');
if (boundaries.repositoryStrategy !== 'hybrid') fail('repository strategy must remain hybrid.');
if (boundaries.identity?.issuer !== 'https://id.garhy.tech') fail('central identity issuer drifted.');
if (boundaries.identity?.secondIdentityProviderAllowed !== false) fail('a second identity provider must not be allowed.');
if (boundaries.sharedApiOrigin !== 'https://api.garhy.tech') fail('shared API origin drifted.');
if (boundaries.controlCenterOrigin !== 'https://app.garhy.tech') fail('control center origin drifted.');
if (boundaries.zeroDuplicateSites !== true) fail('zeroDuplicateSites must remain true.');
if (boundaries.zeroFalsePass !== true) fail('zeroFalsePass must remain true.');

for (const name of boundaries.apps ?? []) {
  if (!fs.existsSync(path.join(root, 'apps', name, 'README.md'))) fail(`missing app boundary: apps/${name}`);
}
for (const name of boundaries.packages ?? []) {
  if (!fs.existsSync(path.join(root, 'packages', name, 'README.md'))) fail(`missing package boundary: packages/${name}`);
}
for (const relativePath of boundaries.forbiddenDirectMigrations ?? []) {
  if (fs.existsSync(path.join(root, relativePath))) fail(`forbidden direct migration present: ${relativePath}`);
}

if (!process.exitCode) {
  console.log('GARHY PLATFORM BOOTSTRAP PASS');
  console.log('Validated canonical hybrid platform boundaries with no duplicate product surfaces.');
}
