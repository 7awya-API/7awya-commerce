# Phase 15 — Transactional Email Integration

## Objective

Integrate the GARHY TECH Cloudflare transactional email Worker with WordPress and WooCommerce without storing secrets in Git or removing safe platform fallbacks.

## Allowed scope

- Runtime configuration for the Worker URL and bearer secret.
- Branded registration email verification and welcome messages.
- Rate-limited OTP request/verification endpoints with short-lived, one-time proofs.
- Branded password-reset and password-changed notifications.
- Branded WooCommerce order and payment confirmations.
- Fallback to native WordPress/WooCommerce email when the Worker is unavailable.
- Privacy-safe integration events and documentation.

## Prohibited scope

- No production credentials or API tokens in Git.
- No payment credentials, card data, or customer email addresses in logs.
- No deployment or DNS changes.
- No changes to checkout payment processing or order totals.
- No forced email-verification login block unless explicitly enabled at runtime.

## Acceptance criteria

- All new PHP files pass syntax validation.
- WordPress core registration/password mail is suppressed only after branded delivery succeeds.
- WooCommerce processing-order email remains a fallback when branded delivery fails.
- OTP codes are hashed at rest, expire, are rate-limited, and use one-time verification proofs.
- Email service configuration requires HTTPS and secrets remain runtime-only.

## Stop condition

Stop after the WordPress/WooCommerce integration is implemented and reviewed. Cloudflare deployment remains a separate operational step.
