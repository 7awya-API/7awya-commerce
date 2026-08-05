# Shared API Client

This package boundary is reserved for server-safe WordPress and WooCommerce API contracts shared by the TanStack storefront and repository tooling.

It must:

- use WooCommerce and WordPress as the authoritative data sources;
- keep privileged credentials on the server;
- validate configured hosts and paths against an allowlist;
- expose typed, minimal DTOs rather than raw administrative responses;
- implement bounded timeouts, explicit retry policy, and structured errors;
- avoid storing product, price, stock, customer, order, coupon, or promotion records independently.

Implementation begins only after the original TanStack source is imported and its existing API layer is audited. This prevents creating a duplicate or incompatible client before the real application contract is known.
