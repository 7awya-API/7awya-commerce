# GT BOT — GitHub Copilot bridge

This service lets the WordPress GT BOT use **GitHub Copilot** instead of a direct model-provider API key. Copilot usage is billed/limited by the GitHub account's AI Credits allowance and GitHub budget controls.

## Security model

- The GitHub token exists only on the bridge host as `COPILOT_GITHUB_TOKEN`.
- WordPress never receives or stores the GitHub token.
- WordPress signs every request with HMAC-SHA256 using a shared secret.
- Requests older than 90 seconds are rejected.
- The bridge does not expose filesystem, shell, repository, browser, or external-source context to GT BOT.
- No customer message bodies are intentionally logged by this service.
- The WordPress assistant falls back to deterministic catalog/account help if Copilot is unavailable or the included AI Credits allowance is exhausted.

## Requirements

- Node.js 22.x.
- GitHub Copilot CLI installed on the bridge host.
- A GitHub account with Copilot access and available GitHub AI Credits.
- A supported GitHub token exposed to the bridge process as `COPILOT_GITHUB_TOKEN`.

Do not commit the token or the shared secret to this repository.

## Bridge environment

```text
COPILOT_GITHUB_TOKEN=<GitHub token; keep secret>
GT_COPILOT_BRIDGE_SECRET=<random shared secret; keep secret>
GT_COPILOT_HOST=127.0.0.1
GT_COPILOT_PORT=8787
GT_COPILOT_MODEL=auto
GT_COPILOT_MAX_AI_CREDITS=1
```

`GT_COPILOT_MAX_AI_CREDITS` is a soft per-response Copilot CLI limit. GitHub account-level budgets remain the authoritative hard spending control.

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
```

If the bridge runs on a different host/container, use a private authenticated network path or HTTPS. Do not expose the bridge directly to the public internet without an authenticated reverse proxy and rate limiting.

## Cost behavior

The implementation does not use an OpenAI API key or direct OpenAI billing. It uses GitHub Copilot authentication. When the GitHub account has included AI Credits available, Copilot can consume that allowance. If the account budget blocks additional usage after the included allowance is exhausted, GT BOT automatically falls back to its deterministic WooCommerce-backed responses instead of requiring paid provider usage.
