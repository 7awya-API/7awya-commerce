# Repository Hardening — 2026-09-04

Status: **PENDING RUNTIME VALIDATION**

Scope:

- preserve the storefront validation fixes prepared in PR #66;
- add explicit Dependabot coverage for `apps/storefront`;
- retire active CI dependency on the historical `integration/tanstack-storefront` branch;
- reconcile Vercel/storefront architecture documentation with the canonical PR-preview + `main` release flow;
- add structural validation guards that fail CI if the retired Preview-branch configuration or storefront Dependabot coverage regresses.

Safety:

- no direct change to `main`;
- no production deployment or Vercel promotion;
- no Cloudflare/DNS mutation;
- no Supabase/database mutation;
- no secret or environment-variable changes;
- no branch deletion or history rewrite.

Validation requirement:

All repository, JavaScript/TypeScript, PHP, security, integration, browser, Preview and packaging checks that apply to the candidate SHA must complete before this maintenance change can be considered accepted. Production promotion remains separately gated and requires explicit owner approval.
