# GARHY TECH Cloudflare Email Integration

This integration connects GT Marketplace to the GARHY TECH transactional email Worker. The Worker remains the only component that owns the sender identity and rendered HTML templates.

## Runtime configuration

Add these values outside Git, normally in `wp-config.php` or host-level environment variables:

```php
define( 'GT_MARKETPLACE_EMAIL_API_URL', 'https://YOUR-WORKER-ENDPOINT/v1/email/send' );
define( 'GT_MARKETPLACE_EMAIL_API_SECRET', 'YOUR-RUNTIME-SECRET' );
```

Do not commit either value.

Optional verification enforcement:

```php
define( 'GT_MARKETPLACE_REQUIRE_EMAIL_VERIFICATION', true );
```

Enforcement only applies when the branded registration verification email was accepted successfully. If the Worker is unavailable, the normal WordPress registration email remains available and the account is not locked behind the external service.

## Integrated events

- New account: `email_verification`.
- Successful email verification: `welcome`.
- OTP request: `otp`.
- Password reset request: `password_reset`.
- Completed password reset: `password_changed`.
- WooCommerce order enters `processing`: `order_confirmation`.
- WooCommerce payment completes: `payment_confirmation`.

## OTP API

Request:

```http
POST /wp-json/gt-marketplace/v1/auth/otp/request
Content-Type: application/json

{"email":"customer@example.com","purpose":"account"}
```

Verify:

```http
POST /wp-json/gt-marketplace/v1/auth/otp/verify
Content-Type: application/json

{"email":"customer@example.com","purpose":"account","code":"123456"}
```

A valid code returns a random `verificationProof` valid for five minutes. Server-side flows can consume it exactly once with:

```php
OtpService::consumeProof( $proof, $email, $purpose );
```

Supported purposes: `account`, `login`, `security`, `checkout`, and `payment`.

## Security behavior

- Worker URL must use HTTPS.
- Bearer secret is never stored in the repository.
- OTP values are stored only as password hashes and expire after 10 minutes.
- OTP request and verification endpoints are rate-limited by HMAC-derived transient keys.
- Verification proofs are random, short-lived, and deleted after successful consumption.
- Recipient addresses and email payloads are not included in integration delivery events.
- Password-reset plaintext values are deliberately ignored.
- Native WordPress/WooCommerce email remains the fallback if the branded Worker does not accept a message.

## Production hardening before public launch

Add Cloudflare Turnstile or an equivalent anti-abuse signal to public OTP requests, validate the final account/checkout UX, and run full wp-env/WooCommerce integration tests before enabling `GT_MARKETPLACE_REQUIRE_EMAIL_VERIFICATION` in production.
