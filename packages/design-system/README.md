# Storefront Design System

This package boundary is reserved for reusable TanStack storefront primitives after the original application is imported.

It must preserve the approved GT Marketplace identity, accessibility requirements, RTL/LTR behavior, responsive layout rules, and official asset constraints. It must not duplicate WordPress commerce logic or become a second content-management layer.

Before extracting components into this package:

1. import and audit the original TanStack source;
2. identify genuinely shared primitives;
3. preserve application behavior and accessibility semantics;
4. keep official brand assets immutable;
5. validate visual parity through preview deployments.
