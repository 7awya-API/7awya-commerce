# GARHY TECH Transactional Email Integration

## Current ownership

GT Marketplace uses one transactional-email architecture with explicit event ownership:

- **Supabase Auth** owns storefront customer identity, signup, email confirmation, password recovery, reauthentication and account-security auth events.
- **WooCommerce** owns commerce state and is the source of order/payment/shipping/refund events.
- **GARHY Email Worker** is the single rendering and delivery platform for branded transactional messages.
- **WordPress/WooCommerce** calls the Worker server-to-server for commerce notifications; browser code must never receive an email API secret.

Do not activate a second WordPress registration/email-verification/password-reset authority for storefront users while Supabase Auth remains the customer identity provider.

## Runtime configuration

WordPress runtime only:

```text
GT_MARKETPLACE_EMAIL_API_URL
GT_MARKETPLACE_EMAIL_API_SECRET
```

The URL must use HTTPS. The secret must remain in host/runtime secret storage and must never be committed to Git, emitted to logs, or exposed to browser code.

The GARHY Email Worker uses separate Cloudflare runtime secrets:

```text
API_SECRET
SUPABASE_HOOK_SECRETS
```

`API_SECRET` authenticates trusted WordPress/WooCommerce server calls. `SUPABASE_HOOK_SECRETS` is reserved for Supabase Auth HTTP hooks and must not be reused as the WordPress Bearer secret.

## Supabase Auth email path

The production target is the Supabase **Send Email Auth Hook** calling the same GARHY Email Worker. Supabase HTTP hooks use Standard Webhooks signatures (`webhook-id`, `webhook-timestamp`, `webhook-signature`); the Worker must verify the signature against the raw request body before rendering or sending.

Do not enable the production Send Email Hook until every auth-email action used by GT Marketplace has an explicitly reviewed template and end-to-end validation. Unsupported actions must fail closed rather than silently falling back to arbitrary HTML.

## WooCommerce path

WooCommerce notifications use `WooCommerceNotificationService` and `EmailApiClient` from the core plugin. Current integration intentionally registers the commerce notification service but does not register the legacy WordPress account-verification/OTP/password services because Supabase Auth owns storefront accounts.

The WooCommerce service must maintain idempotency per order event and only invoke the native WooCommerce customer email when branded delivery clearly failed. It must never send branded and native copies after a confirmed Worker success.

## Security contract

The Worker must not become an open relay. Production requirements:

- fixed sender allowlist; primary sender is `GARHY TECH <hello@garhy.ai>`;
- template allowlist;
- recipient validation;
- HTTPS-only sensitive URLs;
- context-appropriate HTML escaping for every dynamic value;
- no arbitrary caller-supplied `From` header or raw HTML body;
- request/body size limits;
- no secrets, OTPs, reset credentials, full message bodies or unnecessary PII in logs;
- retry behavior that does not knowingly create duplicate email;
- transactional and marketing email kept separate.

## Fallback semantics

A native WordPress/WooCommerce fallback is allowed only when the Worker request produced a definite failure. A successful Worker response suppresses the corresponding native customer notification. Network-ambiguity/idempotency handling must be validated before production because a provider success followed by a lost response can otherwise produce duplicates.

## Cloudflare status

Cloudflare deployment, Email Sending domain onboarding, DNS authentication, sender authorization and live delivery are **not** implied by this repository code. They require Cloudflare account access and live verification.

Before production launch verify the actual `garhy.ai` DNS state and live message headers for SPF, DKIM and DMARC alignment. Do not create a second SPF record if one already exists, and do not move immediately to a strict DMARC policy until all legitimate senders are aligned.

## Production gates

1. Worker source reviewed and versioned in this canonical repository.
2. Worker TypeScript/tests/security audit pass from a clean install.
3. Supabase Auth Hook action coverage is complete for enabled flows.
4. Turnstile or equivalent server-side abuse controls protect public signup/recovery/OTP-sensitive entry points where applicable.
5. WooCommerce order/payment duplicate-prevention and fallback tests pass.
6. Cloudflare sender/domain/DNS authentication is verified live.
7. Real Gmail/Outlook mailbox tests verify rendering, From, Subject, preheader, RTL/LTR and authentication headers.
8. Production WordPress/WooCommerce origin exists and real commerce E2E email flows pass.

Until these gates are satisfied, keep PR #16 Draft and do not describe the email platform as Production Ready.
