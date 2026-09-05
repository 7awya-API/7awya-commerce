#!/usr/bin/env node

import { writeFile } from 'node:fs/promises';

const REQUIRED_WORKFLOWS = [
  'Repository validation',
  'JavaScript and TypeScript quality',
  'PHP quality',
  'Security analysis',
  'Production security baseline',
  'Storefront integration contract',
  'Storefront browser E2E',
  'GARHY INVITE import parity',
  'GARHY INVITE extraction parity',
  'GARHY Telegram automation parity',
  'Production commerce origin readiness',
  'GARHY TECH full-platform Preview',
  'WordPress runtime E2E',
];

function option(name, fallback = null) {
  const index = process.argv.indexOf(name);
  return index === -1 ? fallback : process.argv[index + 1] || fallback;
}

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

const token = process.env.GITHUB_TOKEN;
const repository = process.env.GITHUB_REPOSITORY;
const headSha = process.env.GARHY_HEAD_SHA;
const pullRequest = process.env.GARHY_PR_NUMBER;
const evidencePath = option('--evidence', '/tmp/garhy-ci-evidence.json');
const timeoutMinutes = Number(option('--timeout-minutes', '35'));
const pollSeconds = Number(option('--poll-seconds', '15'));

if (!token || !repository || !headSha || !pullRequest) {
  throw new Error('GARHY_RELEASE_GATE_ENV_INCOMPLETE');
}
if (!Number.isFinite(timeoutMinutes) || timeoutMinutes <= 0) {
  throw new Error('GARHY_RELEASE_GATE_TIMEOUT_INVALID');
}
if (!Number.isFinite(pollSeconds) || pollSeconds < 5) {
  throw new Error('GARHY_RELEASE_GATE_POLL_INVALID');
}

const deadline = Date.now() + timeoutMinutes * 60_000;
const apiUrl = `https://api.github.com/repos/${repository}/actions/runs?per_page=100`;

async function fetchRuns() {
  const response = await fetch(apiUrl, {
    headers: {
      Accept: 'application/vnd.github+json',
      Authorization: `Bearer ${token}`,
      'X-GitHub-Api-Version': '2022-11-28',
    },
  });
  if (!response.ok) {
    throw new Error(`GARHY_RELEASE_GATE_GITHUB_HTTP_${response.status}`);
  }
  const payload = await response.json();
  return (payload.workflow_runs || []).filter(
    (run) =>
      run.head_sha === headSha &&
      (run.event === 'pull_request' || run.event === 'workflow_dispatch'),
  );
}

function latestRunByName(runs, name) {
  const matching = runs.filter((run) => run.name === name);
  const pullRequestRun = matching
    .filter((run) => run.event === 'pull_request')
    .sort((left, right) => right.id - left.id)[0];
  if (pullRequestRun) return pullRequestRun;
  return matching
    .filter((run) => run.event === 'workflow_dispatch')
    .sort((left, right) => right.id - left.id)[0];
}

while (Date.now() < deadline) {
  const runs = await fetchRuns();
  const workflows = REQUIRED_WORKFLOWS.map((name) => {
    const run = latestRunByName(runs, name);
    return {
      name,
      present: Boolean(run),
      runId: run?.id ?? null,
      runAttempt: run?.run_attempt ?? null,
      event: run?.event ?? null,
      status: run?.status ?? 'missing',
      conclusion: run?.conclusion ?? null,
      headSha: run?.head_sha ?? null,
      htmlUrl: run?.html_url ?? null,
      createdAt: run?.created_at ?? null,
      updatedAt: run?.updated_at ?? null,
    };
  });

  const failed = workflows.filter(
    (workflow) =>
      workflow.status === 'completed' && workflow.conclusion && workflow.conclusion !== 'success',
  );
  if (failed.length) {
    await writeFile(
      evidencePath,
      `${JSON.stringify({ ok: false, headSha, pullRequest, workflows }, null, 2)}\n`,
      'utf8',
    );
    throw new Error(
      `GARHY_RELEASE_GATE_FAILED:${failed
        .map(
          (workflow) =>
            `${workflow.name}=${workflow.conclusion}:run=${workflow.runId}:event=${workflow.event}:url=${workflow.htmlUrl}`,
        )
        .join(',')}`,
    );
  }

  const green = workflows.every(
    (workflow) =>
      workflow.present && workflow.status === 'completed' && workflow.conclusion === 'success',
  );
  if (green) {
    const evidence = {
      schemaVersion: 2,
      ok: true,
      repository,
      pullRequest: Number(pullRequest),
      headSha,
      checkedAt: new Date().toISOString(),
      commerceAuthority: 'garhy-native',
      workflows,
    };
    await writeFile(evidencePath, `${JSON.stringify(evidence, null, 2)}\n`, 'utf8');
    console.log(
      `GARHY_RELEASE_GATE=PASS authority=garhy-native workflows=${workflows.length} headSha=${headSha}`,
    );
    process.exit(0);
  }

  const pending = workflows
    .filter(
      (workflow) =>
        !workflow.present || workflow.status !== 'completed' || workflow.conclusion !== 'success',
    )
    .map(
      (workflow) =>
        `${workflow.name}:${workflow.status}:run=${workflow.runId ?? 'none'}:event=${workflow.event ?? 'none'}`,
    );
  console.log(`GARHY_RELEASE_GATE=WAIT ${pending.join(' | ')}`);
  await sleep(pollSeconds * 1000);
}

throw new Error(`GARHY_RELEASE_GATE_TIMEOUT:${headSha}`);
