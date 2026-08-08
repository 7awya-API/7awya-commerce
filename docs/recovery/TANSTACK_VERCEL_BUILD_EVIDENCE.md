# TanStack Vercel Build Recovery Evidence

This document records verifiable information extracted from the historical Vercel deployment for `gt-marketplace`. It is recovery evidence only and is not a substitute for the original source repository.

## Source identity

- GitHub organization: `Garhy-tech`
- repository recorded by Vercel: `GT-MARKETPLACE`
- branch recorded by Vercel: `enterprise-foundation`
- commit recorded by Vercel: `515c75dc26aaedaba370531ad15a75e65b6240e9`
- commit message recorded by Vercel: `Initial enterprise foundation`
- package name shown during build: `garhy-tech-marketplace`
- package manager: pnpm 10.x
- lockfile: `pnpm-lock.yaml` lockfile version 9
- Node engine declared by the application: `>=22.0.0`
- deployment framework detected by the Vercel project: TanStack Start

## Build result

Vercel extracted 8,234 deployment files and installed 308 packages. Client and SSR compilation completed successfully.

The deployment failed after compilation because the Vercel project was configured with a stale Output Directory override:

```text
No Output Directory named "dist" found after the Build completed.
```

The application generated Nitro `.output` artifacts. Current Vercel guidance for TanStack Start with Nitro is to use framework auto-detection and leave Build Command and Output Directory unset rather than treating the application as a static `dist` deployment.

## Confirmed runtime dependencies

```text
@radix-ui/react-label 2.1.12
@radix-ui/react-slot 1.3.0
@radix-ui/react-tabs 1.1.18
@supabase/ssr 0.12.3
@supabase/supabase-js 2.110.7
@tailwindcss/vite 4.3.3
@tanstack/react-query 5.101.2
@tanstack/react-router 1.170.18
@tanstack/react-start 1.168.32
@tanstack/router-plugin 1.168.23
class-variance-authority 0.7.1
clsx 2.1.1
framer-motion 12.42.2
i18next 26.3.6
i18next-browser-languagedetector 8.2.1
lucide-react 0.575.0
next-themes 0.4.6
react 19.2.7
react-dom 19.2.7
react-i18next 17.0.10
sonner 2.0.7
tailwind-merge 3.6.0
tailwindcss 4.3.3
tw-animate-css 1.4.0
zod 3.25.76
```

## Confirmed development dependencies

```text
@eslint/js 9.39.5
@types/node 24.13.3
@types/react 19.2.17
@types/react-dom 19.2.3
@vitejs/plugin-react 5.2.0
eslint 9.39.5
eslint-config-prettier 10.1.8
eslint-plugin-prettier 5.5.6
eslint-plugin-react-hooks 5.2.0
eslint-plugin-react-refresh 0.4.26
globals 15.15.0
husky 9.1.7
lightningcss 1.33.0
nitro 3.0.260603-beta
prettier 3.9.5
typescript 5.9.2
typescript-eslint 8.62.0
vite 8.1.5
```

## Confirmed build scripts

```json
{
  "prepare": "husky",
  "build": "vite build"
}
```

## Confirmed route and feature surface

Compiled route names show the historical application included at least:

```text
/
/catalog
/catalog/:category
/catalog/:category/:subcategory
/product/:slug
/search
/cart
/checkout
/wishlist
/contact
/account
/account/profile
/account/security
/account/addresses
/account/orders
/account/orders/:id
/account/wallet
/account/coupons
/account/rewards
/account/recently-viewed
/account/notifications
/account/settings
/admin
/admin/products
/admin/categories
/admin/brands
/admin/flash-deals
/admin/customers
/admin/orders
/admin/analytics
/admin/notifications
/admin/integrations
/admin/settings
```

This surface indicates the historical application contained storefront, account, checkout, and administrative UI. It does not prove that the underlying data model or security controls are suitable for production.

## Recovery boundary

Do not reconstruct proprietary source solely from compiled chunks, route names, or dependency versions. Restore the original Git repository or an audited source archive. This evidence may be used to:

- verify that a restored repository matches the historical application;
- identify missing package or route surfaces;
- correct Vercel framework settings;
- plan the WordPress/WooCommerce integration audit.

It must not be used to claim source recovery, behavioral parity, data integrity, or security equivalence.
