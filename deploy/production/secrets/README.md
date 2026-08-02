# Production secrets

This directory must contain local secret files only on the production host. Secret values must never be committed, pasted into pull requests, stored in `.env.production`, or exposed to browser JavaScript.

Run:

```bash
bash deploy/production/scripts/init-secrets.sh
```

The script creates strong local database, WordPress salt, administrator, and Supabase webhook secret files with mode `0600`. It does not print their values.

The remotely managed Cloudflare Tunnel token must be placed manually in:

```text
cloudflare_tunnel_token
```

Before activating WooCommerce event export, the Supabase Edge Function secret named `GT_MARKETPLACE_WEBHOOK_SECRET` must exactly match the local file:

```text
supabase_webhook_secret
```

Rotate the Cloudflare token and Supabase webhook secret through their official control planes. Do not reuse either token for another service or environment.
