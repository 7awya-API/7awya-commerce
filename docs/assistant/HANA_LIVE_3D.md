# HΛNΛ Live 3D Companion

## Architecture

- `src/components/hana/hana-avatar-3d-element.js` registers the dependency-free `<hana-avatar-3d>` WebGL 1 custom element and renders the HANA mascot from procedural meshes. It stays JavaScript because it is a browser-native custom element rather than a typed React module.
- `src/components/hana/hana-avatar-3d.tsx` is the React wrapper. It retains the approved `HanaBadge` until the custom element reports `data-ready`, then hides the fallback.
- The authenticated `/hana` route uses the 3D character and continues to send messages through the existing `askHanaStore` server function.
- The global assistant panel and mobile bottom navigation use compact static render mode. The main chat avatar is the only continuously animated store instance.

## States and performance

- `idle`: normal pose
- `think`: thinking expression and floating dots
- `listen`: listening ring expression (visual state only; no microphone is connected)
- `speak`: short response-mouth animation (visual state only; no TTS or audio lip-sync is connected)

The custom element supports `static` for one-frame rendering on compact icons, pauses continuous animation when offscreen or the document is hidden, clamps device pixel ratio, uses WebGL low-power preference, and respects `prefers-reduced-motion`. If WebGL is unavailable or shader initialization fails, the approved original HANA face remains visible.

## Store scope and security

This change is presentation-only. It does not change the store's products, cart, checkout, account data, payment processing, shipping, or AI request backend. `askHanaStore` remains behind Supabase authentication and its existing 20 requests / 10 minutes rate limit. No secrets are placed in browser code.

## Validation

From `apps/storefront`:

```sh
pnpm test
pnpm typecheck
pnpm build:cloudflare
```

Then test responsive RTL/LTR views, WebGL fallback, reduced-motion and the exact preview candidate before release.

## Rollback

Remove the `HanaAvatar3D` imports/usages from the route, mobile navigation and assistant panel; restore the previous `HanaBadge` imports; remove the wrapper and `hana-avatar-3d-element.js`. The existing assistant backend remains unchanged.

## CI infrastructure note

The candidate CI runner returned `startup_failure` before creating any jobs. This is an infrastructure-level failure, not a test failure. A new commit is used to trigger a fresh run; required tests and production-like build remain release gates.
