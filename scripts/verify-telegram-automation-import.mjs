#!/usr/bin/env node

import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';

const projectRoot = path.resolve('projects/automations/telegram-publishing');
const manifestPath = path.join(projectRoot, 'source-manifest.json');
const forbiddenTopLevelKeys = ['id', 'versionId', 'webhookId', 'shared', 'pinData'];
const secretPatterns = [
  ['Telegram bot token', /\b\d{6,15}:[A-Za-z0-9_-]{30,}\b/],
  ['OpenAI API key', /\bsk-(?:proj-)?[A-Za-z0-9_-]{20,}\b/],
  ['JWT', /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/],
  ['Private key', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
  ['Database URL', /\b(?:postgres(?:ql)?|mysql|mongodb(?:\+srv)?|redis):\/\/[^\s"']+/i],
];

function gitBlobSha1(bytes) {
  const header = Buffer.from(`blob ${bytes.length}\0`, 'utf8');
  return createHash('sha1').update(header).update(bytes).digest('hex');
}

function fail(message) {
  throw new Error(message);
}

function validateWorkflow(relativePath, raw, workflow) {
  if (!workflow || typeof workflow !== 'object' || Array.isArray(workflow)) {
    fail(`${relativePath}: workflow must be a JSON object`);
  }
  if (!Array.isArray(workflow.nodes) || workflow.nodes.length === 0) {
    fail(`${relativePath}: nodes must be a non-empty array`);
  }
  if (!workflow.connections || typeof workflow.connections !== 'object') {
    fail(`${relativePath}: connections must be an object`);
  }
  if (workflow.active !== false) {
    fail(`${relativePath}: sanitized workflow must remain inactive`);
  }

  for (const key of forbiddenTopLevelKeys) {
    if (key in workflow && workflow[key] !== null && workflow[key] !== '') {
      fail(`${relativePath}: forbidden export metadata remains: ${key}`);
    }
  }

  for (const node of workflow.nodes) {
    if (node?.credentials && Object.keys(node.credentials).length > 0) {
      fail(`${relativePath}: credential reference remains on ${node.name ?? '<unnamed>'}`);
    }
  }

  for (const [category, pattern] of secretPatterns) {
    if (pattern.test(raw)) {
      fail(`${relativePath}: probable ${category} detected`);
    }
  }
}

async function main() {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (manifest.schemaVersion !== 1) fail('Unsupported Telegram source manifest version.');
  if (manifest.sourceRepository !== 'Garhy-tech/garhy-tech-telegram-n8n') {
    fail('Unexpected Telegram migration source repository.');
  }
  if (!/^[0-9a-f]{40}$/.test(manifest.sourceCommit ?? '')) {
    fail('Telegram source commit must be a full SHA-1.');
  }
  if (!Array.isArray(manifest.files) || manifest.files.length !== 2) {
    fail('Telegram source manifest must contain exactly the two canonical workflows.');
  }

  const expectedPaths = new Set([
    'workflows/topic-registration.json',
    'workflows/telegram-publishing-system.json',
  ]);

  for (const entry of manifest.files) {
    if (!expectedPaths.delete(entry.path)) {
      fail(`Unexpected or duplicate Telegram workflow manifest path: ${entry.path}`);
    }
    if (!/^[0-9a-f]{40}$/.test(entry.sourceGitBlobSha1 ?? '')) {
      fail(`${entry.path}: sourceGitBlobSha1 must be a full Git SHA-1.`);
    }

    const absolutePath = path.join(projectRoot, entry.path);
    const bytes = await readFile(absolutePath);
    const actualBlobSha = gitBlobSha1(bytes);
    if (actualBlobSha !== entry.sourceGitBlobSha1) {
      fail(
        `${entry.path}: imported content drifted from legacy source blob ` +
          `${entry.sourceGitBlobSha1}; got ${actualBlobSha}`,
      );
    }

    const raw = bytes.toString('utf8');
    let workflow;
    try {
      workflow = JSON.parse(raw);
    } catch (error) {
      fail(`${entry.path}: invalid JSON: ${error.message}`);
    }
    validateWorkflow(entry.path, raw, workflow);
  }

  if (expectedPaths.size > 0) {
    fail(`Missing Telegram workflow(s): ${[...expectedPaths].join(', ')}`);
  }

  console.log(
    `GARHY Telegram automation parity passed for ${manifest.files.length} exact sanitized workflow(s).`,
  );
}

main().catch((error) => {
  console.error(`Telegram automation parity failed: ${error.message}`);
  process.exitCode = 1;
});
