# GT BOT — GitHub Copilot bridge

GT BOT uses **GitHub Copilot CLI** as an optional language layer behind WordPress/WooCommerce. It does not require an OpenAI API key. WooCommerce remains the source of truth for products, cart state, orders, prices and availability.

## Access policy

GT BOT is intentionally **account-only**:

- Guests can open the floating panel only to see the sign-in/create-account action.
- The WordPress REST assistant endpoint rejects unauthenticated requests.
- A valid same-origin WordPress REST nonce is required in addition to the authenticated session.
- The default customer quota is 6 messages per 10 minutes and 30 messages per day.
- Only a small subset of messages can reach Copilot: by default 3 AI calls per customer per day and 10 AI calls globally per day.
- High-frequency intents such as product results, cart state, latest order status, account navigation, WhatsApp, phone and support routing are answered locally without consuming AI credits.

The AI quotas can be overridden server-side without changing frontend code:

```text
GT_MARKETPLACE_GTBOT_USER_AI_DAILY_LIMIT=3
GT_MARKETPLACE_GTBOT_GLOBAL_AI_DAILY_LIMIT=10
```

Set either value to `0` to disable Copilot calls while keeping deterministic GT BOT functions available to signed-in customers.

## Scope policy

GT BOT may answer only within the customer-facing scope of **GARHY TECH / GT Marketplace**, including:

- published WooCommerce products, categories, brands, prices and availability;
- shopping, cart, account and order navigation;
- customer support and approved contact routes such as WhatsApp and phone;
- GARHY TECH business contact routes;
- shipping, returns, warranty or payment information only when verified store context actually contains that information.

Out-of-scope general questions are rejected before Copilot is called whenever possible. The Copilot bridge also receives an explicit store-only system contract and must return `GT_OUT_OF_SCOPE` for unrelated requests. It must not invent store facts when verified context is missing.

## Privacy and security model

- The GitHub token exists only on the bridge host as `COPILOT_GITHUB_TOKEN`.
- WordPress never receives or stores the GitHub token.
- WordPress signs every bridge request with HMAC-SHA256 using a shared secret.
- Signed requests expire after 60 seconds and request IDs are replay-protected in the bridge process.
- The bridge accepts one active Copilot request at a time by default.
- Copilot receives no customer identity, cookies, cart contents or order history. Private WooCommerce questions are answered locally inside WordPress.
- The CLI is started with filesystem read/write, shell, URL, memory and GitHub MCP tool access denied.
- Custom instructions, remote sessions, remote export, auto-update and experimental features are disabled for the bridge process.
- The child process receives a minimal environment and never receives the bridge HMAC secret.
- No customer message bodies are intentionally logged by this service.
- If Copilot, its token or the available AI Credits are unavailable, GT BOT falls back to deterministic WooCommerce-backed responses.

## Requirements

- Node.js 22.x.
- GitHub Copilot CLI installed on the private bridge host.
- A GitHub account with Copilot access and available GitHub AI Credits.
- A supported token exposed as `COPILOT_GITHUB_TOKEN`.

For a headless/non-interactive host, use a supported fine-grained personal access token owned by the personal GitHub account with the **Copilot Requests** account permission. Classic `ghp_` personal access tokens are not supported by Copilot CLI.

Never commit the token or the shared secret to this repository.

## Bridge environment

```text
COPILOT_GITHUB_TOKEN=<supported GitHub token; keep secret>
GT_COPILOT_BRIDGE_SECRET=<random shared secret; keep secret>
GT_COPILOT_HOST=127.0.0.1
GT_COPILOT_PORT=8787
GT_COPILOT_MODEL=claude-haiku-4.5
GT_COPILOT_MAX_AI_CREDITS=35
```

The default model is deliberately a fast/lower-cost model suitable for short ecommerce answers. The model remains configurable because availability can differ by Copilot plan.

`GT_COPILOT_MAX_AI_CREDITS` is a **soft per-response session limit**. It is not a replacement for GitHub account-level budget controls. WordPress-side daily quotas are the primary application-level protection against a large number of visitors consuming the included allowance.

Start the bridge with:

```text
node services/gtbot-copilot/server.mjs
```

Health check:

```text
GET /health
```

Chat endpoint:

```text
POST /v1/chat
```

## WordPress environment

Configure WordPress on the server with:

```text
GT_MARKETPLACE_COPILOT_BRIDGE_URL=http://127.0.0.1:8787/v1/chat
GT_MARKETPLACE_COPILOT_BRIDGE_SECRET=<same shared secret>
GT_MARKETPLACE_GTBOT_USER_AI_DAILY_LIMIT=3
GT_MARKETPLACE_GTBOT_GLOBAL_AI_DAILY_LIMIT=10
```

Keep the bridge on localhost, a private container network or another authenticated private network path. Do not expose `/v1/chat` directly to the public internet.

## Cost behavior

The implementation does not use OpenAI API billing. Copilot is reached through GitHub authentication and consumes GitHub AI Credits according to GitHub's current Copilot rules. Deterministic answers are preferred first, repeated AI answers are cached per authenticated customer for 30 minutes, and both per-customer and global daily AI-call limits are enforced before WordPress invokes the bridge.
