# Brand Communications and Media Foundation — Status

This isolated stacked branch adds the communications and media foundation requested by the owner. It is not Phase 05 and does not change the official-logo acceptance gate in Phase 04.

## Implemented

- role-based public email routing for founder, support, business, finance, careers, partnerships, security, legal, privacy, abuse, notifications, hello, and no-reply addresses;
- icon-only WhatsApp, Instagram, Facebook business, Facebook founder, and Threads links with accessible labels;
- responsive contact hub and compact footer variant;
- first-visit intro overlay with persistent completion state, keyboard dismissal, Escape handling, focus trapping, and reduced-motion handling;
- dedicated contact page template;
- optimized local media references with strict byte-size and SHA-256 verification during import.

## Media provenance and boundaries

The panther/GT artwork is used only as decorative owner-supplied reference media. It is not treated as, named as, or substituted for the blocked official GT Marketplace logo required by Phase 04.

Expected optimized assets:

| Asset | Bytes | SHA-256 |
|---|---:|---|
| `gt-panther-monogram-reference.webp` | 7,812 | `350920d8eaa4c948a4b7ea5fc36e7d597e54dc6408730d651ec7ce69736fdc83` |
| `garhy-office-command-center.webp` | 27,594 | `93dbcb6784e4dd196281561c2247323e7f577f670b7f06bd559ed548d00a5adf` |
| `garhy-tech-first-visit-intro.mp4` | 25,373 | `8ec7a7edb6900b95731156941d7a75eca9437d6b434eef383566de4e8862cf9a` |

No successful import or CI result is claimed until GitHub Actions completes and the final repository blobs are read back.
