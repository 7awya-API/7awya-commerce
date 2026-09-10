# GARHY TECH Email System

Canonical transactional email Worker for **GARHY TECH**, `garhy.ai`, and `hello@garhy.ai`.

This application is the reviewed continuation of the owner-provided `garhy-tech-email-system.zip`. It lives inside the main GT Marketplace repository and must not become a parallel repository or a second email system.

## Ownership

- **Supabase Auth** owns storefront signup, email confirmation, password recovery, reauthentication and auth-security email events.
- **WooCommerce** owns commerce state and commerce notification events.
- **GARHY Email Worker** owns branded transactional rendering and Cloudflare delivery.
- Browser code never receives email delivery secrets.

## Included

- Cloudflare Worker using the Email Service `send_email` binding.
- Fixed sender allowlist: **GARHY TECH <hello@garhy.ai>**.
- Arabic RTL + English LTR sections with explicit language/direction markers.
- Shared table-based responsive design system for broad mail-client compatibility.
- Subject, preheader, HTML and plain-text output.
- Bearer-authenticated server API for trusted WordPress/WooCommerce calls.
- Standard Webhooks HMAC verification for the Supabase Send Email Auth Hook.
- No arbitrary caller-supplied HTML or `From` address.
- HTML escaping, HTTPS-only action URLs, recipient validation and request size limits.
- Privacy-reduced logs that omit recipients, secrets, OTPs and message bodies.

## Templates

`welcome`, `email_verification`, `otp`, `password_reset`, `password_changed`, `login_alert`, `order_confirmation`, `payment_confirmation`, `invoice`, `shipping_update`, `security_alert`, `general_notification`.

Templates not yet tied to an owned production event must remain dormant until their trigger and idempotency contract are reviewed.

## Official logo

The supplied GARHY TECH logo is an immutable brand asset. Do not redraw, vectorize, AI-recreate, recolor, crop, simplify or substitute it.

The original Worker embedded a roughly 398 KB JPEG as a CID attachment in every message. The canonical Worker instead accepts `BRAND_LOGO_URL`, which must point over HTTPS to the exact owner-approved asset bytes. Production sending fails closed when that URL is not configured. This avoids adding hundreds of kilobytes to every email without altering the logo itself.

## Local setup

```bash
npm ci
npm run check
```

For development only, copy `.dev.vars.example` to `.dev.vars` and use separate non-production secrets. Never commit `.dev.vars`.

## Cloudflare runtime

Secrets:

```text
API_SECRET
SUPABASE_HOOK_SECRETS
```

`API_SECRET` authenticates trusted WordPress/WooCommerce server calls. `SUPABASE_HOOK_SECRETS` authenticates Supabase Auth HTTP hooks and must be stored separately. Do not reuse one secret for both trust boundaries.

Non-secret variables include the fixed sender metadata, public Supabase project origin, allowed authentication redirect origins and the official HTTPS logo asset URL.

## Supabase Auth hook

Endpoint:

```text
POST /v1/supabase/auth-email
```

This route does **not** use the WordPress Bearer secret. It verifies the raw body with Standard Webhooks headers (`webhook-id`, `webhook-timestamp`, `webhook-signature`) using HMAC-SHA256 and a five-minute timestamp window.

Currently reviewed auth actions:

- `signup` → email verification
- `recovery` → password reset
- `magiclink` → six-digit email sign-in OTP
- `reauthentication` → six-digit OTP
- `password_changed_notification` → password-changed notice

Unsupported actions fail closed. Do not enable the production Send Email Hook until every auth action enabled in the Supabase project has an approved GARHY template and E2E validation.

## Generic server API

Trusted server callers use Bearer authentication for:

```text
GET  /v1/templates
POST /v1/email/render
POST /v1/email/send
```

The send endpoint accepts a recipient, template identifier and structured data only. It does not accept arbitrary HTML or a caller-controlled sender.

## Production gates

Do not call this platform Production Ready until all of the following are evidenced:

1. Clean-install TypeScript/tests/dependency audits pass.
2. Email-specific rejection/escaping/URL/idempotency/fallback tests pass.
3. Supabase Auth Hook action coverage is complete.
4. WooCommerce duplicate prevention and fallback semantics pass under real order/payment flows.
5. Cloudflare Email Sending/domain/sender onboarding is live and verified.
6. The exact official logo is hosted over HTTPS and `BRAND_LOGO_URL` is configured.
7. Real Gmail/Outlook sends are inspected for rendering and SPF/DKIM/DMARC alignment.
8. The production-like WordPress/WooCommerce origin exists and full transactional E2E flows pass.

No Cloudflare deployment, DNS authentication or real mailbox delivery is implied merely by this source code.
