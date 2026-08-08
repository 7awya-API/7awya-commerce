# Phase 15 — Transactional Email Platform

## Objective

Integrate the existing GARHY TECH transactional email system into GT Marketplace without introducing a second account authority, duplicated templates, or duplicate notification triggers.

## Binding ownership

- Supabase Auth owns storefront customer signup, authentication, email confirmation, recovery and auth-security events.
- WooCommerce owns order/payment/shipping/refund state.
- GARHY Email Worker owns branded transactional rendering and Cloudflare-based delivery.
- WordPress core-plugin email services may remain as compatibility/reference code, but storefront account verification/OTP/password services must not be registered while Supabase Auth remains the account authority.

## Required system behavior

- Arabic RTL + English LTR email content.
- Fixed GARHY TECH sender identity; no caller-controlled From address.
- Shared layout/design components and template allowlist.
- Subject, preheader, HTML and plain-text form for every active template.
- Context-appropriate escaping and HTTPS-only sensitive links.
- No email API secret in storefront/browser code.
- WooCommerce notification idempotency and native fallback only after definite branded-delivery failure.
- Supabase Send Email HTTP Hook requests verified with Standard Webhooks signatures against the raw body.
- Unsupported auth-email actions fail closed until explicitly reviewed.
- No Resend dependency unless a separately approved requirement later demonstrates a need for it.

## Production gates

1. Worker source is versioned under the canonical repository and passes clean-install checks.
2. Email-specific tests cover authentication rejection, invalid recipients/templates, escaping/URL validation and signed Supabase hook verification.
3. Supabase auth-email action coverage is complete for every enabled account flow.
4. Public signup/recovery/OTP-sensitive entry points have server-side abuse controls where required.
5. WooCommerce duplicate/fallback tests pass.
6. Cloudflare Email Sending, sender/domain authentication and live DNS are verified.
7. Real mailbox tests are performed and SPF/DKIM/DMARC results are checked from received headers.
8. Real WordPress/WooCommerce production-like origin E2E flows pass.

Do not mark this phase Production Ready and do not merge to the final production branch while any required gate is missing.
