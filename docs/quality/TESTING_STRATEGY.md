# Testing Strategy

## Static validation

PHP syntax, WordPress Coding Standards, PHPCompatibility, PHPStan, JSON parsing, TypeScript, JavaScript linting, formatting, domain policy, secret scanning, and package structure.

## Unit tests

Pure PHP domain and requirement behavior without WordPress bootstrapping where possible.

## Integration tests

Plugin activation, service registration, WooCommerce availability, capabilities, data ownership, and future API permission callbacks.

## End-to-end tests

`wp-env` plus Playwright for theme activation, front-page rendering, Arabic RTL and English LTR behavior, keyboard navigation, responsive layouts, cart and checkout flows, vendor boundaries, and failure recovery.

A test is never reported as passed unless it ran successfully. Environment-dependent checks must be marked `SKIPPED` with the exact reason.
