import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const wpRequire = createRequire(require.resolve('@wordpress/env/package.json'));
const simpleGit = wpRequire('simple-git');

test('patched Git wrapper preserves local repository operations and rejects VISUAL editor injection', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'garhy-dependency-guard-'));
  try {
    const cleanEnv = { PATH: process.env.PATH, TERM: 'xterm' };
    const git = simpleGit(dir).env(cleanEnv);
    await git.init();
    await git.addConfig('user.name', 'Dependency compatibility check');
    await git.addConfig('user.email', 'test@example.invalid');
    await writeFile(join(dir, 'fixture.txt'), 'isolated fixture\n');
    await git.add('fixture.txt');
    await git.commit('isolated baseline');
    assert.equal((await git.log()).total, 1);
    assert.equal((await git.status()).isClean(), true);
    await assert.rejects(
      git.env({ ...cleanEnv, VISUAL: '/nonexistent/garhy-test-editor' }).raw(['commit', '--amend']),
      /not permitted|unsafe|allowUnsafeEditor/i,
    );
    assert.equal((await git.env(cleanEnv).log()).latest.message, 'isolated baseline');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
