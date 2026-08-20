// Release-candidate trigger only: release assembly logic is intentionally unchanged.
import { cp, copyFile, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const legacyRoot = join(
  repoRoot,
  'projects/invitations/mostafa-amira-2026/legacy-source'
);
const runtimeRoot = join(repoRoot, 'apps/invite/runtime');

function outputFromArgs() {
  const index = process.argv.indexOf('--output');
  if (index === -1) return join(repoRoot, 'dist/garhy-invite');
  const value = process.argv[index + 1];
  if (!value || value.startsWith('--')) throw new Error('GARHY_INVITE_OUTPUT_REQUIRED');
  return isAbsolute(value) ? resolve(value) : resolve(repoRoot, value);
}

function isWithin(parent, child) {
  const path = relative(parent, child);
  return path === '' || (!path.startsWith('..') && !isAbsolute(path));
}

function enhanceIndex(source) {
  const marker = '<meta name="author" content="GARHY TECH" />';
  const headClose = '</head>';
  if (!source.includes(marker) || !source.includes(headClose)) {
    throw new Error('GARHY_INVITE_INDEX_ENHANCEMENT_ANCHOR_MISSING');
  }
  if (source.includes('data-garhy-enhancement="mobile-dock"')) {
    throw new Error('GARHY_INVITE_INDEX_ENHANCEMENT_ALREADY_PRESENT');
  }

  const enhancement = [
    '  <link rel="stylesheet" href="/assets/garhy-invite/mobile-dock.css" data-garhy-enhancement="mobile-dock" />',
    '  <script src="/assets/garhy-invite/mobile-dock.js" data-garhy-enhancement="mobile-dock" defer></script>'
  ].join('\n');

  return source.replace(headClose, `${enhancement}\n${headClose}`);
}

const output = outputFromArgs();
const protectedSources = [
  repoRoot,
  legacyRoot,
  join(repoRoot, 'packages/event-engine'),
  join(repoRoot, 'projects/invitations/mostafa-amira-2026'),
  join(repoRoot, 'infrastructure/vercel/invite')
];

if (output === repoRoot || protectedSources.slice(1).some(source => isWithin(source, output))) {
  throw new Error(`GARHY_INVITE_UNSAFE_OUTPUT:${output}`);
}

await rm(output, { recursive: true, force: true });
await mkdir(join(output, 'app-v2'), { recursive: true });
await mkdir(join(output, 'platform/runtime'), { recursive: true });
await mkdir(join(output, 'assets/garhy-invite'), { recursive: true });
await mkdir(join(output, 'schemas'), { recursive: true });

const exactCopies = [
  ['app-v2/styles.css', 'app-v2/styles.css'],
  ['app-v2/app.js', 'app-v2/app.js'],
  ['app-v2/supabase-config.js', 'app-v2/supabase-config.js']
];

for (const [source, target] of exactCopies) {
  await copyFile(join(legacyRoot, source), join(output, target));
}

const legacyIndex = await readFile(join(legacyRoot, 'app-v2/index.html'), 'utf8');
await writeFile(join(output, 'index.html'), enhanceIndex(legacyIndex), 'utf8');

const enhancementCopies = [
  ['mobile-dock.css', 'assets/garhy-invite/mobile-dock.css'],
  ['mobile-dock.js', 'assets/garhy-invite/mobile-dock.js']
];
for (const [source, target] of enhancementCopies) {
  await copyFile(join(runtimeRoot, source), join(output, target));
}

await cp(join(legacyRoot, 'assets/v2'), join(output, 'assets/v2'), {
  recursive: true,
  force: false,
  errorOnExist: true
});

await copyFile(
  join(repoRoot, 'packages/event-engine/browser/core.js'),
  join(output, 'platform/runtime/core.js')
);
await copyFile(
  join(repoRoot, 'packages/event-engine/event.schema.json'),
  join(output, 'schemas/invite-event.schema.json')
);
await copyFile(
  join(repoRoot, 'infrastructure/vercel/invite/vercel.preview.json'),
  join(output, 'vercel.json')
);

const event = JSON.parse(
  await readFile(join(repoRoot, 'projects/invitations/mostafa-amira-2026/event.json'), 'utf8')
);
event.$schema = '../schemas/invite-event.schema.json';
await writeFile(join(output, 'app-v2/event.json'), `${JSON.stringify(event, null, 2)}\n`, 'utf8');

console.log(JSON.stringify({
  ok: true,
  output,
  source: 'projects/invitations/mostafa-amira-2026/legacy-source',
  runtime: 'packages/event-engine/browser/core.js',
  event: 'projects/invitations/mostafa-amira-2026/event.json',
  schema: 'packages/event-engine/event.schema.json',
  deploymentConfig: 'infrastructure/vercel/invite/vercel.preview.json',
  enhancements: enhancementCopies.map(([, target]) => target)
}, null, 2));
