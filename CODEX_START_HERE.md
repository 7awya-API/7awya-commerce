# Codex: Start Here

Read `AGENTS.md`, this file, and `CODEX_TASKS/01_FOUNDATION.md` completely before changing any file.

Confirm the current branch is:

```text
codex/phase-01-foundation
```

Execute Phase 01 only.

Audit and harden the repository foundation without implementing storefront, catalog, product-card, customer-account, vendor-marketplace, checkout-customization, advertising, payment, or shipping features.

Run:

```bash
bash .codex/setup.sh
bash .codex/validate.sh
```

Verify:

- the block theme is structurally valid;
- the core plugin loads safely and handles missing requirements without fatal errors;
- Arabic RTL and English LTR readiness;
- canonical domain usage is limited to `https://garhy.ai` and approved email addresses;
- no unapproved subdomain exists;
- no fake official logo exists;
- no Vercel configuration or deployment workflow exists;
- no secret or credential exists;
- CI failures are not suppressed.

Fix foundation defects only. At completion, list changed files and commands, report all validation evidence and skips, summarize security/accessibility implications and remaining risks, prepare a pull-request summary, and stop.
