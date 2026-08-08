# Production vendor input

Run `deploy/production/scripts/prepare-vendor.sh` before building the production image.

The script downloads WooCommerce `10.9.4` from the official WordPress.org distribution, validates the plugin header, tests the ZIP archive, and creates:

- `woocommerce-10.9.4.zip`
- `SHA256SUMS`

Both generated files are intentionally ignored by Git. The Docker build refuses to continue unless the local archive matches the generated SHA-256 manifest and contains the approved WooCommerce version.

Never replace the archive with a ZIP from email, chat, an unofficial mirror, or an unknown marketplace.
