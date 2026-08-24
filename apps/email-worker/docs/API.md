# GARHY TECH Email API

## Health

```http
GET /health
```

Returns minimal service health only; it does not expose environment or version metadata.

## Trusted server API

The following routes require:

```http
Authorization: Bearer <API_SECRET>
```

### Templates

```http
GET /v1/templates
```

### Render without sending

```http
POST /v1/email/render
Content-Type: application/json
```

```json
{
  "template": "welcome",
  "data": {
    "name": "Ahmed",
    "dashboardUrl": "https://garhy.ai/account"
  }
}
```

### Send

```http
POST /v1/email/send
Content-Type: application/json
```

```json
{
  "to": "customer@example.com",
  "template": "order_confirmation",
  "data": {
    "name": "Ahmed",
    "orderNumber": "GT-1001",
    "amount": "125.00",
    "currency": "USD",
    "orderUrl": "https://garhy.ai/account"
  }
}
```

The API never accepts arbitrary HTML or a custom sender.

## Supabase Auth Hook

```http
POST /v1/supabase/auth-email
Content-Type: application/json
webhook-id: ...
webhook-timestamp: ...
webhook-signature: v1,...
```

This route intentionally does **not** accept the WordPress/WooCommerce Bearer token. It is authenticated using the Standard Webhooks signature created by Supabase Auth and verified against `SUPABASE_HOOK_SECRETS` using the raw request body.

The reviewed `magiclink` action renders the numeric six-digit token through the
`otp` template. The storefront verifies that token with Supabase Auth using the
email OTP type; the worker never logs or stores the code.

Unsupported auth-email actions fail closed until a reviewed GARHY TECH template and flow exist.
