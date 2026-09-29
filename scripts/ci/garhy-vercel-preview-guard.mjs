#!/usr/bin/env node

const token = process.env.VERCEL_TOKEN;
const teamId = process.env.VERCEL_TEAM_ID;
const projectName = process.env.VERCEL_PROJECT_NAME || 'gt-marketplace';
const configuredProjectId = process.env.VERCEL_PROJECT_ID || '';
const allowedGarhyDomains = new Set(['garhy.ai', 'www.garhy.ai']);

if (!token) throw new Error('VERCEL_TOKEN is required.');
if (!teamId) throw new Error('VERCEL_TEAM_ID is required.');
if (configuredProjectId && !/^prj_/.test(configuredProjectId)) {
  throw new Error(`Unexpected configured Vercel project id: ${configuredProjectId}`);
}

async function request(path, options = {}) {
  const response = await fetch(`https://api.vercel.com${path}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {}),
    },
  });

  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { raw: text };
    }
  }

  return { response, data };
}

function projectIdFromDeployment(deployment) {
  return deployment?.projectId || deployment?.project?.id || null;
}

function deploymentId(deployment) {
  return deployment?.id || deployment?.uid || null;
}

function assertProjectIdentity(project) {
  if (!configuredProjectId && project?.name !== projectName) {
    throw new Error(`Unexpected Vercel project name: ${project?.name || '<missing>'}`);
  }
  if (!/^prj_/.test(project?.id || '')) {
    throw new Error(`Unexpected Vercel project id: ${project?.id || '<missing>'}`);
  }
  if (configuredProjectId && project.id !== configuredProjectId) {
    throw new Error(
      `Canonical Vercel project id mismatch: expected ${configuredProjectId}, got ${project.id}`,
    );
  }
}

async function resolveProject() {
  const lookupIdentifier = configuredProjectId || projectName;
  const lookup = await request(
    `/v9/projects/${encodeURIComponent(lookupIdentifier)}?teamId=${encodeURIComponent(teamId)}`,
  );
  let created = false;
  let project = lookup.data;

  if (lookup.response.status === 404 && configuredProjectId) {
    throw new Error(`Canonical Vercel project ${configuredProjectId} was not found.`);
  }

  if (lookup.response.status === 404) {
    const create = await request(`/v11/projects?teamId=${encodeURIComponent(teamId)}`, {
      method: 'POST',
      body: JSON.stringify({
        name: projectName,
        skipGitConnectDuringLink: true,
      }),
    });
    if (![200, 201].includes(create.response.status)) {
      throw new Error(
        `Unable to restore ${projectName}: HTTP ${create.response.status} ${JSON.stringify(create.data)}`,
      );
    }
    created = true;
    project = create.data;
  } else if (!lookup.response.ok) {
    throw new Error(
      `Unable to resolve ${lookupIdentifier}: HTTP ${lookup.response.status} ${JSON.stringify(lookup.data)}`,
    );
  }

  assertProjectIdentity(project);
  console.log(JSON.stringify({ projectId: project.id, projectName: project.name, created }));
}

async function assertDomains(projectId) {
  if (!/^prj_/.test(projectId || '')) throw new Error('A valid project id is required.');
  const result = await request(
    `/v9/projects/${encodeURIComponent(projectId)}/domains?teamId=${encodeURIComponent(teamId)}`,
  );
  if (!result.response.ok) {
    throw new Error(
      `Unable to inspect project domains: HTTP ${result.response.status} ${JSON.stringify(result.data)}`,
    );
  }

  const domains = (result.data?.domains || []).map((domain) =>
    String(domain?.name || '').toLowerCase(),
  );
  const garhyDomains = domains.filter(
    (domain) => domain === 'garhy.ai' || domain.endsWith('.garhy.ai'),
  );
  const forbidden = garhyDomains.filter((domain) => !allowedGarhyDomains.has(domain));
  if (forbidden.length) {
    throw new Error(
      `Unapproved GARHY domain attached to canonical project: ${forbidden.join(', ')}`,
    );
  }
  console.log(
    JSON.stringify({
      ok: true,
      projectId,
      domains,
      allowedGarhyDomains: [...allowedGarhyDomains],
      attachedCanonicalDomains: garhyDomains,
    }),
  );
}

function validateDeploymentIdentity(deployment, projectId) {
  const id = deploymentId(deployment);
  if (!/^dpl_/.test(id || '')) throw new Error(`Unexpected deployment id: ${id || '<missing>'}`);
  if (!configuredProjectId && deployment?.name !== projectName) {
    throw new Error(`Unexpected deployment project name: ${deployment?.name || '<missing>'}`);
  }
  const resolvedProjectId = projectIdFromDeployment(deployment);
  if (resolvedProjectId && resolvedProjectId !== projectId) {
    throw new Error(`Deployment project mismatch: ${resolvedProjectId}`);
  }
  if (deployment?.readyState !== 'READY' && deployment?.state !== 'READY') {
    throw new Error(
      `Deployment is not READY: ${deployment?.readyState || deployment?.state || '<missing>'}`,
    );
  }
  return id;
}

async function findPreviewBySha(projectId, sha) {
  if (!/^prj_/.test(projectId || '')) throw new Error('A valid project id is required.');
  if (!/^[0-9a-f]{40}$/i.test(sha || '')) throw new Error('A full Git SHA is required.');

  const result = await request(
    `/v7/deployments?projectId=${encodeURIComponent(projectId)}` +
      `&sha=${encodeURIComponent(sha)}&state=READY&limit=20&teamId=${encodeURIComponent(teamId)}`,
  );
  if (!result.response.ok) {
    throw new Error(
      `Unable to list exact-SHA deployments: HTTP ${result.response.status} ${JSON.stringify(result.data)}`,
    );
  }

  for (const deployment of result.data?.deployments || []) {
    if (deployment?.target !== null && typeof deployment?.target !== 'undefined') continue;
    if (deployment?.meta?.garhyPreviewFixture !== '1') continue;
    if (!configuredProjectId && deployment?.name !== projectName) continue;
    const metadataSha = deployment?.meta?.githubCommitSha;
    if (metadataSha && String(metadataSha).toLowerCase() !== sha.toLowerCase()) continue;

    const id = validateDeploymentIdentity(deployment, projectId);
    const url = deployment?.url ? `https://${deployment.url}` : '';
    if (!url) continue;
    console.log(JSON.stringify({ found: true, id, projectId, sha, url, target: null }));
    return;
  }

  console.log(JSON.stringify({ found: false, projectId, sha, url: null, target: null }));
}

async function getDeployment(idOrUrl) {
  const lookup = String(idOrUrl || '').replace(/^https?:\/\//, '');
  if (!lookup) throw new Error('Deployment id or URL is required.');
  return request(
    `/v13/deployments/${encodeURIComponent(lookup)}?teamId=${encodeURIComponent(teamId)}`,
  );
}

async function inspectDeployment(idOrUrl, projectId) {
  const result = await getDeployment(idOrUrl);
  if (!result.response.ok) {
    throw new Error(
      `Unable to inspect deployment: HTTP ${result.response.status} ${JSON.stringify(result.data)}`,
    );
  }
  const id = validateDeploymentIdentity(result.data, projectId);
  console.log(
    JSON.stringify({
      id,
      projectId,
      target: result.data?.target ?? null,
      url: result.data?.url ? `https://${result.data.url}` : String(idOrUrl),
      readyState: result.data?.readyState || result.data?.state,
    }),
  );
}

async function assertPreview(idOrUrl, projectId) {
  const result = await getDeployment(idOrUrl);
  if (!result.response.ok) {
    throw new Error(
      `Unable to inspect Preview deployment: HTTP ${result.response.status} ${JSON.stringify(result.data)}`,
    );
  }
  const id = validateDeploymentIdentity(result.data, projectId);
  if (result.data?.target !== null && typeof result.data?.target !== 'undefined') {
    throw new Error(`Expected non-production Preview target, got ${result.data.target}`);
  }
  console.log(
    JSON.stringify({
      ok: true,
      id,
      projectId,
      target: null,
      url: result.data?.url ? `https://${result.data.url}` : String(idOrUrl),
      deployment: result.data,
    }),
  );
}

async function deleteBootstrap(id, projectId) {
  if (!/^dpl_/.test(id || ''))
    throw new Error(`Invalid bootstrap deployment id: ${id || '<missing>'}`);
  const lookup = await getDeployment(id);
  if (lookup.response.status === 404) {
    console.log(JSON.stringify({ ok: true, id, alreadyAbsent: true }));
    return;
  }
  if (!lookup.response.ok) {
    throw new Error(
      `Unable to inspect bootstrap deployment ${id}: HTTP ${lookup.response.status} ${JSON.stringify(lookup.data)}`,
    );
  }

  const resolvedId = validateDeploymentIdentity(lookup.data, projectId);
  if (resolvedId !== id) throw new Error(`Bootstrap ID mismatch: ${resolvedId}`);
  if (lookup.data?.target !== 'production') {
    throw new Error(
      `Refusing to delete non-production deployment ${id}: target=${lookup.data?.target}`,
    );
  }

  const deletion = await request(
    `/v13/deployments/${encodeURIComponent(id)}?teamId=${encodeURIComponent(teamId)}`,
    {
      method: 'DELETE',
    },
  );
  if (!deletion.response.ok) {
    throw new Error(
      `Unable to delete bootstrap deployment ${id}: HTTP ${deletion.response.status} ${JSON.stringify(deletion.data)}`,
    );
  }
  if (deletion.data?.uid !== id || deletion.data?.state !== 'DELETED') {
    throw new Error(`Unexpected bootstrap deletion result: ${JSON.stringify(deletion.data)}`);
  }

  const after = await getDeployment(id);
  if (after.response.status !== 404) {
    throw new Error(
      `Bootstrap deployment ${id} still resolves after deletion: HTTP ${after.response.status}`,
    );
  }

  console.log(JSON.stringify({ ok: true, id, state: 'DELETED' }));
}

const [command, ...args] = process.argv.slice(2);

switch (command) {
  case 'resolve-project':
    await resolveProject();
    break;
  case 'assert-domains':
    await assertDomains(args[0]);
    break;
  case 'find-preview-by-sha':
    await findPreviewBySha(args[0], args[1]);
    break;
  case 'inspect-deployment':
    await inspectDeployment(args[0], args[1]);
    break;
  case 'assert-preview':
    await assertPreview(args[0], args[1]);
    break;
  case 'delete-bootstrap':
    await deleteBootstrap(args[0], args[1]);
    break;
  default:
    throw new Error(`Unknown command: ${command || '<missing>'}`);
}
