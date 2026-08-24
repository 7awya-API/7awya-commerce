#!/usr/bin/env bash
set -Eeuo pipefail

required=(
  SECURITY.md
  .github/CODEOWNERS
  .github/dependabot.yml
  .github/workflows/production-security.yml
  .github/workflows/supabase-edge-quality.yml
  .dockerignore
  phpcs.xml.dist
  phpstan.neon.dist
  tests/stubs/wordpress.stub
  wp-content/mu-plugins/gt-marketplace-security.php
  deploy/cloudflare-security-baseline.md
  scripts/cloudflare-security-hardening.mjs
  scripts/cloudflare-canonical-redirect.mjs
  scripts/cloudflare-release-audit.mjs
  deploy/wordpress-production-hardening.md
  deploy/production/Dockerfile
  deploy/production/compose.yml
  deploy/production/compose.backups.yml
  deploy/production/php.ini
  deploy/production/apache-security.conf
  deploy/production/wordpress-config-extra.php
  deploy/production/.env.production.example
  deploy/production/scripts/init-secrets.sh
  deploy/production/scripts/prepare-vendor.sh
  deploy/production/scripts/backup.sh
  deploy/production/scripts/backup-uploads.sh
  deploy/production/scripts/bootstrap-wordpress.sh
  deploy/production/scripts/wp-cron.sh
  deploy/production/scripts/validate-origin.sh
  deploy/production/scripts/deploy.sh
  deploy/production/scripts/restore-database.sh
  deploy/production/scripts/restore-uploads.sh
  supabase/migrations/20260802145500_harden_marketplace_access_and_indexes.sql
  supabase/migrations/20260802163700_enforce_webhook_idempotency_integrity.sql
  supabase/functions/gt-marketplace-ingest/deno.json
  supabase/functions/gt-marketplace-ingest/index.ts
  supabase/functions/gt-marketplace-ingest/handler.ts
  supabase/functions/gt-marketplace-ingest/handler_test.ts
  wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/Configuration.php
  wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/WebhookSigner.php
  wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/WebhookClient.php
  wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/SupabaseIntegrationService.php
  wp-content/plugins/gt-marketplace-core/src/Integrations/WooCommerce/SupabaseOrderEventExporter.php
  tests/unit/Integrations/Supabase/WebhookClientTest.php
  tests/unit/Integrations/WooCommerce/SupabaseOrderEventExporterTest.php
)

for file in "${required[@]}"; do
  test -s "$file" || {
    printf 'ERROR: required security file is missing or empty: %s\n' "$file" >&2
    exit 1
  }
done

php -l wp-content/mu-plugins/gt-marketplace-security.php
php -l deploy/production/wordpress-config-extra.php
php -l wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/Configuration.php
php -l wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/WebhookSigner.php
php -l wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/WebhookClient.php
php -l wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/SupabaseIntegrationService.php
php -l wp-content/plugins/gt-marketplace-core/src/Integrations/WooCommerce/SupabaseOrderEventExporter.php
php -l tests/unit/Integrations/Supabase/WebhookClientTest.php
php -l tests/unit/Integrations/WooCommerce/SupabaseOrderEventExporterTest.php

bash deploy/production/scripts/validate-origin.sh static

grep -Fq '<file>wp-content/mu-plugins</file>' phpcs.xml.dist
grep -Fq 'Integrations/Supabase' phpstan.neon.dist
grep -Fq 'Content-Security-Policy' wp-content/mu-plugins/gt-marketplace-security.php
grep -Fq 'X-Content-Type-Options' wp-content/mu-plugins/gt-marketplace-security.php
grep -Fq 'DISALLOW_FILE_EDIT' wp-content/mu-plugins/gt-marketplace-security.php
grep -Fq 'xmlrpc_enabled' wp-content/mu-plugins/gt-marketplace-security.php
grep -Fq 'xmlrpc_methods' wp-content/mu-plugins/gt-marketplace-security.php
grep -Fq 'rest_endpoints' wp-content/mu-plugins/gt-marketplace-security.php
grep -Fq 'force row level security' supabase/migrations/20260802145500_harden_marketplace_access_and_indexes.sql
grep -Fq 'service_role' supabase/migrations/20260802145500_harden_marketplace_access_and_indexes.sql
grep -Fq 'idempotency key reuse with different event data' supabase/migrations/20260802163700_enforce_webhook_idempotency_integrity.sql
grep -Fq 'on conflict (project_id, idempotency_key) do nothing' supabase/migrations/20260802163700_enforce_webhook_idempotency_integrity.sql
grep -Fq '"@supabase/functions-js/edge-runtime.d.ts": "jsr:@supabase/functions-js@2.110.7/edge-runtime.d.ts"' supabase/functions/gt-marketplace-ingest/deno.json
grep -Fq '"@supabase/supabase-js": "npm:@supabase/supabase-js@2.110.7"' supabase/functions/gt-marketplace-ingest/deno.json
grep -Fq "import '@supabase/functions-js/edge-runtime.d.ts';" supabase/functions/gt-marketplace-ingest/index.ts
grep -Fq "from '@supabase/supabase-js'" supabase/functions/gt-marketplace-ingest/handler.ts
grep -Fq 'MAX_BODY_BYTES = 262_144' supabase/functions/gt-marketplace-ingest/handler.ts
grep -Fq 'verifySignature' supabase/functions/gt-marketplace-ingest/handler.ts
grep -Fq 'idempotency_conflict' supabase/functions/gt-marketplace-ingest/handler.ts
grep -Fq 'deno test handler_test.ts' supabase/functions/gt-marketplace-ingest/deno.json
grep -Fq 'deno-version: v2.9.2' .github/workflows/supabase-edge-quality.yml
grep -Fq 'package-ecosystem: github-actions' .github/dependabot.yml
grep -Fq "APPROVED_HOST   = 'mtbnoqqfhpplpgzzgnth.supabase.co'" wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/Configuration.php
grep -Fq 'MAX_BODY_BYTES         = 262144' wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/WebhookClient.php
grep -Fq 'gt_supabase_idempotency_conflict' wp-content/plugins/gt-marketplace-core/src/Integrations/Supabase/WebhookClient.php
grep -Fq "GT_ENABLE_SUPABASE_EXPORT=0" deploy/production/.env.production.example
grep -Fq "GT_MARKETPLACE_SUPABASE_EXPORT_ENABLED" deploy/production/wordpress-config-extra.php
grep -Fq "ENABLE_CONSTANT = 'GT_MARKETPLACE_SUPABASE_EXPORT_ENABLED'" wp-content/plugins/gt-marketplace-core/src/Integrations/WooCommerce/SupabaseOrderEventExporter.php
grep -Fq 'order.status_changed' wp-content/plugins/gt-marketplace-core/src/Integrations/WooCommerce/SupabaseOrderEventExporter.php
grep -Fq 'gt_supabase_idempotency_conflict' tests/unit/Integrations/Supabase/WebhookClientTest.php
grep -Fq 'IdempotencyConflictIsNotRetried' tests/unit/Integrations/WooCommerce/SupabaseOrderEventExporterTest.php
grep -Fq 'garhy_block_sensitive_source_probes_v1' scripts/cloudflare-security-hardening.mjs
grep -Fq 'garhy_www_to_apex_308_v1' scripts/cloudflare-canonical-redirect.mjs
grep -Fq "const PHASE = 'http_request_dynamic_redirect'" scripts/cloudflare-canonical-redirect.mjs
grep -Fq 'status_code: 308' scripts/cloudflare-canonical-redirect.mjs
grep -Fq 'preserve_query_string: true' scripts/cloudflare-canonical-redirect.mjs
grep -Fq 'lower(http.request.uri.path.extension) in {"php" "php3" "php4" "php5" "php7" "php8" "phtml" "phar"}' scripts/cloudflare-security-hardening.mjs
grep -Fq 'lower(http.request.uri.path) ne "/wp-admin/admin-ajax.php"' scripts/cloudflare-security-hardening.mjs
grep -Fq 'lower(http.request.uri.path) ne "/wp-admin/admin-post.php"' scripts/cloudflare-security-hardening.mjs
grep -Fq 'not starts_with(lower(http.request.uri.path), "/wp-json/")' scripts/cloudflare-security-hardening.mjs
grep -Fq 'not starts_with(lower(http.request.uri.path), "/wc-api/")' scripts/cloudflare-security-hardening.mjs
grep -Fq 'not (lower(http.request.uri.query) contains "wc-ajax=")' scripts/cloudflare-security-hardening.mjs
grep -Fq 'not (lower(http.request.uri.query) contains "wc-api=")' scripts/cloudflare-security-hardening.mjs

if grep -Fq 'payment=(self)' wp-content/mu-plugins/gt-marketplace-security.php; then
  printf 'ERROR: the application header policy must not restrict payment providers implicitly.\n' >&2
  exit 1
fi

if git ls-files | grep -E '(^|/)(\.env|wp-config\.php|id_rsa|id_ed25519)$'; then
  printf 'ERROR: a forbidden local secret/configuration file is tracked.\n' >&2
  exit 1
fi

if git ls-files 'wp-content/**/*.map' | grep -q .; then
  printf 'ERROR: production source maps must not be tracked under wp-content.\n' >&2
  exit 1
fi

if git grep -InE 'sb_secret_[A-Za-z0-9_-]{20,}|(service_role|anon)[[:space:]]*[:=][[:space:]]*[A-Za-z0-9._-]{40,}' -- ':!scripts/check-production-security.sh'; then
  printf 'ERROR: a Supabase elevated or legacy key appears to be tracked.\n' >&2
  exit 1
fi

grep -Fq '"license": "UNLICENSED"' package.json

printf 'Production security baseline: PASS\n'
