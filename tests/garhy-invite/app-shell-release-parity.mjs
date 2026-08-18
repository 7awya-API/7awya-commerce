import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const legacyRoot = join(
  repoRoot,
  'projects/invitations/mostafa-amira-2026/legacy-source'
);

function releaseFromArgs() {
  const index = process.argv.indexOf('--release');
  if (index === -1) return join(repoRoot, 'dist/garhy-invite');
  const value = process.argv[index + 1];
  if (!value || value.startsWith('--')) throw new Error('GARHY_INVITE_RELEASE_REQUIRED');
  return isAbsolute(value) ? resolve(value) : resolve(repoRoot, value);
}

async function digest(path) {
  return createHash('sha256').update(await readFile(path)).digest('hex');
}

async function assertSameBytes(actual, expected, label) {
  assert.equal(await digest(actual), await digest(expected), `${label}: byte parity failed`);
}

async function listFiles(root, prefix = '') {
  const current = join(root, prefix);
  const entries = await readdir(current, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const child = join(prefix, entry.name);
    if (entry.isDirectory()) files.push(...await listFiles(root, child));
    else if (entry.isFile()) files.push(child.replaceAll('\\', '/'));
    else throw new Error(`GARHY_INVITE_UNSUPPORTED_RELEASE_ENTRY:${child}`);
  }
  return files.sort();
}

const release = releaseFromArgs();
const exactFiles = [
  ['index.html', join(legacyRoot, 'app-v2/index.html')],
  ['app-v2/styles.css', join(legacyRoot, 'app-v2/styles.css')],
  ['app-v2/app.js', join(legacyRoot, 'app-v2/app.js')],
  ['app-v2/supabase-config.js', join(legacyRoot, 'app-v2/supabase-config.js')],
  ['platform/runtime/core.js', join(repoRoot, 'packages/event-engine/browser/core.js')],
  ['schemas/invite-event.schema.json', join(repoRoot, 'packages/event-engine/event.schema.json')],
  ['vercel.json', join(repoRoot, 'infrastructure/vercel/invite/vercel.preview.json')]
];

for (const [releasePath, sourcePath] of exactFiles) {
  await assertSameBytes(join(release, releasePath), sourcePath, releasePath);
}

await assertSameBytes(
  join(repoRoot, 'infrastructure/vercel/invite/vercel.preview.json'),
  join(legacyRoot, 'deploy/vercel.preview.json'),
  'promoted preview config vs immutable preview config'
);

const legacyAssets = await listFiles(join(legacyRoot, 'assets/v2'));
const releaseAssets = await listFiles(join(release, 'assets/v2'));
assert.deepEqual(releaseAssets, legacyAssets, 'Release asset path set must match immutable V2 assets exactly.');

for (const asset of legacyAssets) {
  await assertSameBytes(
    join(release, 'assets/v2', asset),
    join(legacyRoot, 'assets/v2', asset),
    `assets/v2/${asset}`
  );
}

const derivedEvent = JSON.parse(
  await readFile(join(repoRoot, 'projects/invitations/mostafa-amira-2026/event.json'), 'utf8')
);
const releaseEvent = JSON.parse(await readFile(join(release, 'app-v2/event.json'), 'utf8'));
assert.equal(releaseEvent.$schema, '../schemas/invite-event.schema.json');
releaseEvent.$schema = derivedEvent.$schema;
assert.deepEqual(
  releaseEvent,
  derivedEvent,
  'Release event may differ from the derived flagship configuration only by the deployable schema reference.'
);

const expectedFiles = [
  ...exactFiles.map(([path]) => path),
  'app-v2/event.json',
  ...legacyAssets.map(path => `assets/v2/${path}`)
].sort();
const actualFiles = await listFiles(release);
assert.deepEqual(actualFiles, expectedFiles, 'Release contains unexpected or missing files.');

for (const prohibited of ['.github/', 'design-system/', 'docs/', 'supabase/', 'deploy/']) {
  assert.equal(
    actualFiles.some(path => path.startsWith(prohibited)),
    false,
    `Release must not expose ${prohibited}`
  );
}

console.log(JSON.stringify({
  ok: true,
  release: relative(repoRoot, release) || release,
  exactFiles: exactFiles.length,
  verifiedAssets: legacyAssets.length,
  totalFiles: actualFiles.length
}, null, 2));
