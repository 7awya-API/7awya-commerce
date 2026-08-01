# Module Boundaries

## Theme

Owns templates, patterns, presentation, responsive styling, accessibility presentation, design tokens, and WooCommerce visual integration.

## Core plugin

Owns marketplace services, capabilities, REST contracts, vendor and commission abstractions, moderation, advertisements, promotions, analytics, notifications, and integration adapters.

## WooCommerce

Owns products, variations, prices, inventory, coupons, cart, checkout, orders, and gateway/shipping contracts.

## Boundary rule

A new feature must be placed according to data ownership and lifecycle, not convenience. Cross-boundary changes require an ADR and explicit tests.
