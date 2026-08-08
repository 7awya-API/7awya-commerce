# Shared Types

This package boundary is reserved for stable cross-application DTOs, validation schemas, and public integration contracts.

Rules:

- Types must reflect the approved WordPress/WooCommerce API contract, not database tables copied into the storefront.
- Public DTOs must minimize personal and operational data.
- Runtime validation must accompany security-sensitive or externally sourced payloads.
- WordPress PHP models, Supabase internal schemas, and TanStack view models must remain separate unless a deliberately versioned contract requires sharing.

Implementation begins after the original TanStack source is imported and audited.
