# Local Development

A full environment is intentionally deferred until a suitable computer is available.

## Requirements

- Node.js 22
- npm
- PHP 8.2 or later
- Composer 2
- Docker Desktop or compatible Docker engine for `wp-env`
- Git

## Setup

```bash
bash .codex/setup.sh
npm run wp:start
npm run wp:setup
bash .codex/validate.sh
npm run test:e2e
```

The default `wp-env` development site is expected at `http://localhost:8888`. Never use production credentials in local configuration.
