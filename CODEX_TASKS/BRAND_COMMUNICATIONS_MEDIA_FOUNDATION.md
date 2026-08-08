# Brand Communications and Media Foundation

## Objective

Add a professional communications layer for GARHY TECH and GT Marketplace without changing the approved official logo, duplicating commercial data, or starting Phase 05 before Phase 04 is clean.

## Branch boundary

This work is intentionally separate from Phase 05. It may be rebased onto the final clean Phase 04 head after the approved official logo binary is supplied and verified.

## Contact routing

### Executive and general

- `founder@garhy.ai` — founder office, executive matters, investors, and high-level strategic correspondence.
- `hello@garhy.ai` — general inquiries and first-contact routing.

### Commercial

- `business@garhy.ai` — enterprise services, proposals, and commercial opportunities.
- `partnerships@garhy.ai` — strategic partnerships, integrations, affiliates, and institutional cooperation.
- `finance@garhy.ai` — invoices, payment reconciliation, billing, and accounting correspondence.

### Customer and people operations

- `support@garhy.ai` — customer support and technical assistance.
- `careers@garhy.ai` — recruitment, applications, and people operations.

### Trust, safety, and governance

- `security@garhy.ai` — responsible vulnerability disclosure and security incidents.
- `privacy@garhy.ai` — privacy requests and data-subject rights.
- `legal@garhy.ai` — legal notices, contracts, and formal legal correspondence.
- `abuse@garhy.ai` — fraud, impersonation, prohibited activity, and abuse reports.

### Outbound-only system identities

- `notifications@garhy.ai` — transactional notifications only; not presented as a support address.
- `noreply@garhy.ai` — automated outbound messages only; not presented as a contact address.

## Public channels

- WhatsApp is exposed through a branded icon action using the normalized international number.
- Instagram, the GARHY TECH business Facebook page, the founder Facebook profile, and Threads are exposed through labelled icons.
- Raw social URLs are not printed in the interface.
- External destinations use safe `rel` attributes.

## Media rules

- Uploaded imagery is treated as presentation media and background artwork, not as a replacement for the official logo binary.
- The panther/GT reference is stored as a verified optimized WebP and remains decorative reference media only.
- The office image is stored as a verified optimized WebP and used as a responsive background with contrast overlays.
- The owner-supplied intro is stored as an optimized local MP4 and used only for the first-visit presentation.
- Intro media loads only when needed, autoplays muted to satisfy browser policy, supports a skip control, respects reduced-motion preferences, and records completion locally so it does not replay on every visit.
- The optimized intro has no audio track, so no nonfunctional sound control is displayed.

## Accessibility and performance

- All icon-only actions have explicit accessible labels.
- Keyboard focus remains trapped within the intro while open and returns to the document after dismissal.
- The intro can always be skipped and has media-error and safety-timeout recovery.
- Background media is decorative and does not replace textual information.
- Video loading is deferred until the first-visit decision is made.
- Automated browser runs bypass the presentation overlay to prevent interference with unrelated regression tests.
- Mobile, RTL, LTR, reduced-motion, and high-contrast states are supported.

## Validation

Run only checks relevant to this branch:

```bash
npm run validate
npm run lint:js
npm run format:check
npm run typecheck
composer lint
composer analyse
composer test
```

Runtime browser checks must verify first-visit playback, repeat-visit suppression, skip, keyboard operation, social destinations, mail routing, RTL/LTR layout, and responsive backgrounds.

The official `@garhy.ai` routing set is explicitly allowlisted by `scripts/check-domain.sh`; unexpected addresses or subdomains remain rejected by CI.
