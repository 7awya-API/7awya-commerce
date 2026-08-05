# Applications

This directory is reserved for deployable applications that belong to the GT Marketplace repository but run independently from the WordPress origin.

## `storefront`

The production TanStack Start storefront must be imported into `apps/storefront` from the original repository and branch:

- `Garhy-tech/GT-MARKETPLACE`
- `enterprise-foundation`

Do not scaffold a replacement application over this path. Preserving the original source and Git history is required.

After the source is restored, run:

```bash
bash scripts/import-tanstack-storefront.sh
```

Vercel must use `apps/storefront` as the Root Directory. WordPress and WooCommerce remain outside this directory and must not be deployed by Vercel.
