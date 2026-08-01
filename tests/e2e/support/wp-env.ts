import { spawnSync } from 'node:child_process';

const npxExecutable = process.platform === 'win32' ? 'npx.cmd' : 'npx';

export const runWp = (...args: string[]): string => {
  const result = spawnSync(
    npxExecutable,
    ['--no-install', 'wp-env', 'run', 'cli', 'wp', ...args],
    {
      cwd: process.cwd(),
      encoding: 'utf8',
      env: process.env,
      timeout: 180_000,
    }
  );

  if (result.error) {
    throw result.error;
  }

  if (result.status !== 0) {
    throw new Error(
      [
        `wp-env command failed: wp ${args.join(' ')}`,
        result.stdout,
        result.stderr,
      ]
        .filter(Boolean)
        .join('\n')
    );
  }

  return result.stdout.trim();
};

export const resetFixtures = (): void => {
  runWp('gt-marketplace', 'fixtures', 'reset');
};

export const seedFixtures = (): void => {
  runWp('gt-marketplace', 'fixtures', 'seed');
};

export const switchLocale = (locale: 'ar' | 'en_US'): void => {
  if (locale === 'ar') {
    runWp('language', 'core', 'install', 'ar');
  }

  runWp('site', 'switch-language', locale);
  runWp('cache', 'flush');
};
