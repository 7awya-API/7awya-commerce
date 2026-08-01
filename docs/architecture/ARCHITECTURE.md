# Architecture

GT Marketplace uses a block theme plus a companion plugin, with WooCommerce retained as the commerce engine.

## Theme

Owns display, `theme.json`, templates, patterns, design tokens, responsive behavior, accessibility presentation, and WooCommerce visual integration.

## Core plugin

Owns marketplace-domain services and future adapters for vendors, commissions, moderation, promotions, advertisements, analytics, notifications, shipping, and payments. It must not duplicate WooCommerce order/cart/product behavior.

## WooCommerce

Owns products, variations, taxonomies, prices, inventory, coupons, carts, checkout, orders, customer commerce data, payment gateway interfaces, and shipping interfaces.

## Change control

Architectural changes require an ADR, tests, migration implications, security implications, and an explicit phase scope.
