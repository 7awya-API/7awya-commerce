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
  wp-content/themes/gt-marketplace-theme/style.css
  wp-content/themes/gt-marketplace-theme/theme.json
  wp-content/themes/gt-marketplace-theme/templates/index.html
  wp-content/plugins/gt-marketplace-core/gt-marketplace-core.php
  wp-content/plugins/gt-marketplace-core/src/Plugin.php
)

for file in "${required[@]}"; do
  [[ -f "$file" ]] || { printf 'ERROR: missing required file %s\n' "$file" >&2; exit 1; }
done

bash scripts/check-domain.sh
bash scripts/check-secrets.sh

php -r '
$files = array_merge([".wp-env.json", "package.json", "composer.json", "tsconfig.json"], glob("wp-content/themes/gt-marketplace-theme/*.json"));
foreach ($files as $file) {
    json_decode(file_get_contents($file), true, 512, JSON_THROW_ON_ERROR);
    echo "JSON PASS: {$file}\n";
}
'

find wp-content -name '*.php' -print0 | xargs -0 -n1 php -l

if (( structural_only )); then
  printf 'Structural validation: PASS\n'
  exit 0
fi

if [[ ! -d vendor ]]; then
  printf 'ERROR: Composer dependencies are not installed. Run bash .codex/setup.sh\n' >&2
  exit 1
fi

composer validate --strict
composer lint
composer analyse
composer test
composer audit

if [[ ! -d node_modules ]]; then
  printf 'ERROR: Node dependencies are not installed. Run bash .codex/setup.sh\n' >&2
  exit 1
fi

npm run lint:js
npm run format:check
npm run typecheck
npm audit --audit-level=high

printf 'Complete validation: PASS\n'
