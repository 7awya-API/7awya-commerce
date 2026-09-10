#!/usr/bin/env bash
set -Eeuo pipefail

structural_only=0
if [[ "${1:-}" == '--structural-only' ]]; then
  structural_only=1
fi

required=(
  AGENTS.md
  CODEX_START_HERE.md
  CODEX_TASKS/00_MASTER_IMPLEMENTATION_PLAN.md
  CODEX_TASKS/01_FOUNDATION.md
  .github/dependabot.yml
  scripts/check-communications-media.php
  scripts/platform-audit.mjs
  infrastructure/platform/resource-inventory.json
  infrastructure/platform/environment-contract.json
  apps/storefront/src/lib/platform-projects.ts
  wp-content/themes/gt-marketplace-theme/style.css
  wp-content/themes/gt-marketplace-theme/theme.json
  wp-content/themes/gt-marketplace-theme/templates/index.html
  wp-content/themes/gt-marketplace-theme/templates/front-page.html
  wp-content/themes/gt-marketplace-theme/templates/page.html
  wp-content/themes/gt-marketplace-theme/templates/single.html
  wp-content/themes/gt-marketplace-theme/templates/archive.html
  wp-content/themes/gt-marketplace-theme/templates/search.html
  wp-content/themes/gt-marketplace-theme/templates/404.html
  wp-content/themes/gt-marketplace-theme/assets/media/embedded/manifest.json
  wp-content/plugins/gt-marketplace-core/gt-marketplace-core.php
  wp-content/plugins/gt-marketplace-core/src/Plugin.php
)

for file in "${required[@]}"; do
  [[ -f "$file" ]] || { printf 'ERROR: missing required file %s\n' "$file" >&2; exit 1; }
done

[[ ! -e vercel.json && ! -e .vercel ]] || {
  printf 'ERROR: Vercel configuration is prohibited in the repository root.\n' >&2
  exit 1
}

# The storefront has its own pnpm lockfile and dependency graph. Keep it under
# explicit Dependabot coverage instead of relying only on the repository root.
if ! grep -qE '^[[:space:]]*directory:[[:space:]]*/apps/storefront[[:space:]]*$' .github/dependabot.yml; then
  printf 'ERROR: Dependabot must explicitly cover /apps/storefront.\n' >&2
  exit 1
fi

# The historical integration branch is retired. PR branches are the Preview
# source and main is the canonical production source after release approval.
if grep -nF 'Preview branch: `integration/tanstack-storefront`' \
  apps/README.md \
  deploy/vercel-storefront.md \
  docs/architecture/SINGLE_REPOSITORY_FINAL_STATE.md; then
  printf 'ERROR: active documentation references the retired storefront Preview branch.\n' >&2
  exit 1
fi

if grep -nE '^[[:space:]]*-[[:space:]]+integration/tanstack-storefront[[:space:]]*$' \
  .github/workflows/storefront-integration.yml; then
  printf 'ERROR: storefront integration CI must not target the retired integration branch.\n' >&2
  exit 1
fi

if grep -RIn --include='*.html' '<?php' wp-content/themes/gt-marketplace-theme/templates wp-content/themes/gt-marketplace-theme/parts; then
  printf 'ERROR: PHP is not executable inside block-template HTML files.\n' >&2
  exit 1
fi

while IFS= read -r -d '' script; do
  bash -n "$script"
done < <(find scripts -type f -name '*.sh' -print0)

bash scripts/check-domain.sh
bash scripts/check-secrets.sh
php scripts/check-communications-media.php

php -r '
$files = array_merge(
    [".wp-env.json", "package.json", "composer.json", "tsconfig.json", "infrastructure/platform/resource-inventory.json", "infrastructure/platform/environment-contract.json"],
    glob("wp-content/themes/gt-marketplace-theme/*.json"),
    glob("wp-content/themes/gt-marketplace-theme/styles/*.json")
);
foreach ($files as $file) {
    json_decode(file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
    echo "JSON PASS: {$file}\n";
}
'

find wp-content tests scripts -name '*.php' -print0 | xargs -0 -n1 php -l

if command -v node >/dev/null 2>&1; then
  find wp-content -name '*.js' -print0 | xargs -0 -n1 node --check
  node --check scripts/platform-audit.mjs
  node scripts/platform-audit.mjs
else
  printf 'ERROR: Node.js is required for platform governance audit.\n' >&2
  exit 1
fi

if (( structural_only )); then
  printf 'Structural validation: PASS\n'
  exit 0
fi

[[ -d vendor ]] || {
  printf 'ERROR: Composer dependencies are not installed. Run bash .codex/setup.sh\n' >&2
  exit 1
}

composer validate --strict
composer lint
composer analyse
composer test
composer audit

[[ -d node_modules ]] || {
  printf 'ERROR: Node dependencies are not installed. Run bash .codex/setup.sh\n' >&2
  exit 1
}

npm run lint:js
npm run format:check
npm run typecheck

# Runtime dependencies must contain no High/Critical advisories. Development
# tooling is additionally blocked at Critical severity. This matches the
# repository security:check contract and avoids unsafe forced downgrades of
# WordPress development-only tooling while keeping production dependency risk
# at zero High/Critical findings.
npm audit --omit=dev --audit-level=high
npm audit --include=dev --audit-level=critical

printf 'Complete validation: PASS\n'
