#!/usr/bin/env node

// Release-candidate trigger only: parity logic is intentionally unchanged.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { lstat, mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const DEFAULT_IMPORT_ROOT = 'projects/invitations/mostafa-amira-2026/legacy-source';
const DEFAULT_MANIFEST = 'projects/invitations/mostafa-amira-2026/IMPORT_MANIFEST.json';
const SOURCE_REPOSITORY = 'Garhy-tech/-GT--MOSTAFA-AMIRA-WEDDING';

function option(name) {
  const index = process.argv.indexOf(name);
  return index === -1 ? null : process.argv[index + 1] || null;
}

function hash(algorithm, ...chunks) {
  const digest = createHash(algorithm);
  for (const chunk of chunks) digest.update(chunk);
  return digest.digest('hex');
}

function gitBlobSha(content) {
  return hash('sha1', Buffer.from(`blob ${content.byteLength}\0`), content);
}

function safeRelativePath(value) {
  const normalized = path.posix.normalize(value.replaceAll('\\', '/'));
  if (normalized === '.' || normalized.startsWith('../') || path.posix.isAbsolute(normalized)) {
    throw new Error(`Unsafe manifest path: ${value}`);
  }
  return normalized;
}

async function walkFiles(root, current = '') {
  const absolute = path.join(root, current);
  const entries = await readdir(absolute, { withFileTypes: true });
  const files = [];

  for (const entry of entries.sort((left, right) => left.name.localeCompare(right.name))) {
    const relative = path.posix.join(current, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await walkFiles(root, relative)));
      continue;
    }
    if (!entry.isFile()) throw new Error(`Unsupported imported object: ${relative}`);
    files.push(relative);
  }

  return files;
}

function sourceTreeEntries(sourceRepo, sourceSha) {
  const output = execFileSync('git', ['-C', sourceRepo, 'ls-tree', '-r', '-l', '-z', sourceSha], {
    encoding: 'utf8',
  });

  return output
    .split('\0')
    .filter(Boolean)
    .map((record) => {
      const tab = record.indexOf('\t');
      if (tab === -1) throw new Error(`Unexpected git ls-tree record: ${record}`);
      const metadata = record.slice(0, tab).trim().split(/\s+/);
      const sourcePath = safeRelativePath(record.slice(tab + 1));
      const [mode, type, sourceBlobSha1, sizeValue] = metadata;
      if (type !== 'blob') throw new Error(`Unsupported source object ${type}: ${sourcePath}`);
      if (!['100644', '100755'].includes(mode)) {
        throw new Error(`Unsupported source mode ${mode}: ${sourcePath}`);
      }
      const size = Number(sizeValue);
      if (!Number.isSafeInteger(size) || size < 0) {
        throw new Error(`Invalid source size ${sizeValue}: ${sourcePath}`);
      }
      return { path: sourcePath, mode, source_blob_sha1: sourceBlobSha1, size };
    })
    .sort((left, right) => left.path.localeCompare(right.path));
}

async function generateManifest({ sourceRepo, sourceSha, importRoot, manifestPath }) {
  const resolvedCommit = execFileSync(
    'git',
    ['-C', sourceRepo, 'rev-parse', `${sourceSha}^{commit}`],
    { encoding: 'utf8' },
  ).trim();
  if (resolvedCommit !== sourceSha) {
    throw new Error(`Source SHA mismatch: expected ${sourceSha}, resolved ${resolvedCommit}`);
  }

  const sourceTree = execFileSync('git', ['-C', sourceRepo, 'rev-parse', `${sourceSha}^{tree}`], {
    encoding: 'utf8',
  }).trim();
  const entries = sourceTreeEntries(sourceRepo, sourceSha);

  let totalBytes = 0;
  const files = [];
  for (const entry of entries) {
    const content = await readFile(path.join(importRoot, entry.path));
    const actualBlobSha = gitBlobSha(content);
    if (content.byteLength !== entry.size || actualBlobSha !== entry.source_blob_sha1) {
      throw new Error(`Imported bytes do not match source blob: ${entry.path}`);
    }
    totalBytes += content.byteLength;
    files.push({
      ...entry,
      sha256: hash('sha256', content),
    });
  }

  const manifest = {
    schema_version: 1,
    source_repository: SOURCE_REPOSITORY,
    source_commit: sourceSha,
    source_tree: sourceTree,
    import_root: DEFAULT_IMPORT_ROOT,
    excluded_source_paths: ['.git/**'],
    file_count: files.length,
    total_bytes: totalBytes,
    files,
  };

  await mkdir(path.dirname(manifestPath), { recursive: true });
  await writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

async function verifyManifest(manifestPath) {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (manifest.schema_version !== 1) throw new Error('Unsupported import manifest version');
  if (manifest.source_repository !== SOURCE_REPOSITORY) {
    throw new Error(`Unexpected source repository: ${manifest.source_repository}`);
  }

  const importRoot = safeRelativePath(manifest.import_root);
  if (importRoot !== DEFAULT_IMPORT_ROOT) throw new Error(`Unexpected import root: ${importRoot}`);

  const expectedPaths = manifest.files.map((file) => safeRelativePath(file.path));
  if (new Set(expectedPaths).size !== expectedPaths.length) {
    throw new Error('Import manifest contains duplicate paths');
  }

  const actualPaths = await walkFiles(importRoot);
  const sortedExpectedPaths = [...expectedPaths].sort((left, right) => left.localeCompare(right));
  const sortedActualPaths = [...actualPaths].sort((left, right) => left.localeCompare(right));
  if (JSON.stringify(sortedActualPaths) !== JSON.stringify(sortedExpectedPaths)) {
    const expected = new Set(expectedPaths);
    const actual = new Set(actualPaths);
    const missing = expectedPaths.filter((file) => !actual.has(file));
    const extra = actualPaths.filter((file) => !expected.has(file));
    throw new Error(
      `Imported file set mismatch; missing=${missing.join(',')} extra=${extra.join(',')}`,
    );
  }

  let totalBytes = 0;
  for (const file of manifest.files) {
    const relative = safeRelativePath(file.path);
    const absolute = path.join(importRoot, relative);
    const metadata = await lstat(absolute);
    if (!metadata.isFile()) throw new Error(`Imported path is not a regular file: ${relative}`);
    const expectedExecutable = file.mode === '100755';
    const actualExecutable = (metadata.mode & 0o111) !== 0;
    if (expectedExecutable !== actualExecutable) {
      throw new Error(`Imported file mode mismatch: ${relative}`);
    }

    const content = await readFile(absolute);
    totalBytes += content.byteLength;
    if (content.byteLength !== file.size) throw new Error(`Size mismatch: ${relative}`);
    if (gitBlobSha(content) !== file.source_blob_sha1) {
      throw new Error(`Git blob mismatch: ${relative}`);
    }
    if (hash('sha256', content) !== file.sha256) throw new Error(`SHA-256 mismatch: ${relative}`);
  }

  if (manifest.file_count !== manifest.files.length || manifest.file_count !== actualPaths.length) {
    throw new Error('Manifest file count mismatch');
  }
  if (manifest.total_bytes !== totalBytes) throw new Error('Manifest total byte count mismatch');

  console.log(
    JSON.stringify(
      {
        ok: true,
        source_repository: manifest.source_repository,
        source_commit: manifest.source_commit,
        source_tree: manifest.source_tree,
        import_root: importRoot,
        file_count: manifest.file_count,
        total_bytes: manifest.total_bytes,
      },
      null,
      2,
    ),
  );
}

async function verifyGitIndex(manifestPath) {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const importRoot = safeRelativePath(manifest.import_root);
  const output = execFileSync('git', ['ls-files', '--stage', '-z', '--', importRoot], {
    encoding: 'utf8',
  });
  const actual = output
    .split('\0')
    .filter(Boolean)
    .map((record) => {
      const tab = record.indexOf('\t');
      if (tab === -1) throw new Error(`Unexpected git index record: ${record}`);
      const [mode, blobSha, stage] = record.slice(0, tab).trim().split(/\s+/);
      if (stage !== '0') throw new Error(`Unmerged git index entry: ${record.slice(tab + 1)}`);
      const fullPath = safeRelativePath(record.slice(tab + 1));
      const prefix = `${importRoot}/`;
      if (!fullPath.startsWith(prefix))
        throw new Error(`Index path escaped import root: ${fullPath}`);
      return { path: fullPath.slice(prefix.length), mode, source_blob_sha1: blobSha };
    })
    .sort((left, right) => left.path.localeCompare(right.path));
  const expected = manifest.files
    .map((file) => ({ path: file.path, mode: file.mode, source_blob_sha1: file.source_blob_sha1 }))
    .sort((left, right) => left.path.localeCompare(right.path));

  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    const mismatch = expected.find(
      (entry, index) => JSON.stringify(entry) !== JSON.stringify(actual[index]),
    );
    throw new Error(
      `Git index does not preserve the source tree: ${JSON.stringify({ expected: mismatch, actual: actual[expected.indexOf(mismatch)] })}`,
    );
  }

  console.log(
    JSON.stringify(
      {
        ok: true,
        index_matches_source_blobs: true,
        indexed_file_count: actual.length,
      },
      null,
      2,
    ),
  );
}

const manifestPath = option('--manifest') || DEFAULT_MANIFEST;
if (process.argv.includes('--generate')) {
  const sourceRepo = option('--source-repo');
  const sourceSha = option('--source-sha');
  if (!sourceRepo || !sourceSha) {
    throw new Error('--generate requires --source-repo and --source-sha');
  }
  await generateManifest({
    sourceRepo,
    sourceSha,
    importRoot: DEFAULT_IMPORT_ROOT,
    manifestPath,
  });
}

await verifyManifest(manifestPath);
if (process.argv.includes('--verify-index')) await verifyGitIndex(manifestPath);
