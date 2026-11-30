#!/usr/bin/env node
/**
 * Image-free storefront policy.
 *
 * This compatibility entry point intentionally does not retrieve remote assets,
 * restore artwork, or write brand/media assets. Keep the script so older build commands remain
 * deterministic while ensuring deleted artwork cannot be reintroduced.
 */
console.log("[brand-assets] image-free storefront: restoration disabled.");
