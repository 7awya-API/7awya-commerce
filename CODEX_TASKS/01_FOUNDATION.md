# Phase 01 — Foundation

## Objective

Audit, correct, install, validate, and harden the repository bootstrap.

## Allowed scope

- Generate and commit dependency lock files.
- Correct structural, metadata, autoloading, script, CI, coding-standard, unit-test, and wp-env defects.
- Verify theme and plugin activation.
- Verify safe handling when WooCommerce or another requirement is unavailable.
- Improve foundation documentation and test reliability.

## Prohibited scope

No storefront design, catalog, product cards, account features, vendor system, checkout customization, ads, payment, shipping, external API, deployment, or production data.

## Acceptance criteria

- `bash .codex/setup.sh` completes.
- `bash .codex/validate.sh` passes.
- `package-lock.json` and `composer.lock` are committed.
- Theme and plugin activate in wp-env.
- Front page renders without fatal errors.
- Missing requirements fail safely.
- Domain and secret checks pass.
- No Vercel configuration or fake logo exists.

## Required evidence

Commands, changed files, validation output, skipped checks, security/accessibility implications, remaining risks, and pull-request summary.

## Stop condition

Stop after foundation acceptance. Do not begin Phase 02.
