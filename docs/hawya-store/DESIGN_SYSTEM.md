# HΛW¥A STORE — Design System

**ID:** HAWYA-DS-001 | **Version:** 1.0.0 | **Status:** Source-derived; browser acceptance pending.

## 1. Principles
Keep one consistent HΛW¥A STORE identity across separate page destinations. Design each route for its own task. Arabic RTL is default and English LTR is required. Use translation-ready copy and CSS logical properties. Touch and keyboard access, readable states and graceful degradation are mandatory. Never let mock data imply commercial truth.

## 2. UI stack
- TanStack Start and TanStack Router
- React 19 and TypeScript
- Tailwind CSS v4 and Lightning CSS
- i18next and react-i18next
- Lucide React icons
- CSS variables, utility classes, inline SVG and SVG category scenes
- Vite / Cloudflare Worker integration as described in the deployment runbook

Inspect current package.json and source before changing dependencies.

## 3. Typography
CSS theme tokens declare:
- Display: Plus Jakarta Sans, Tajawal, system-ui, sans-serif
- Sans: Inter, Tajawal, system-ui, sans-serif
- Arabic: Tajawal, Inter, sans-serif

Arabic headings use the Arabic font token, heavier weight and zero letter spacing. Latin display headings use the display token and tighter tracking. Actual local font files, loaded weights, licensing and network requests were not enumerated in this baseline.

## 4. Core theme values
Light theme:
- Radius: 0.875rem
- Background/card/popover: #ffffff
- Foreground: #171310
- Primary/brand/ring/sidebar primary: #f26a21
- Secondary: #f5f1ed; secondary text: #241a14
- Muted: #f5f3f1; muted text: #6c625b
- Accent/brand soft: #fff0e5; accent text: #9e3e0c
- Border/input/hairline: #e9e2dc
- Conversion: #e85d16
- Surface: #faf8f6

Dark theme:
- Background: #11100f
- Foreground: #fffaf6
- Card/popover: #1b1816
- Primary/brand/ring/conversion: #ff8a45
- Secondary/muted: #29231f
- Muted text: #c2b5aa
- Accent/brand soft: #38251a
- Surface: #151210
- Elevated surface: #211b17

Source of truth: apps/storefront/src/styles.css and public/assets/gt-brand.css. Confirm computed cascade and contrast in the real browser.

## 5. Responsive/layout contracts
AGENTS.md specifies an 8 px spacing system, minimum 44 px touch targets, visible keyboard focus, no unintended horizontal overflow and visual checks at widths:
1440, 1024, 768, 430, 390 and 320 px.

The existing source test checks selected geometry:
- mobile hero card: 174 px height;
- reference mobile product card: 286 px;
- mobile product media region: 170 px;
- product rail item: 448 px.

These are source-test contracts for specific components, not universal dimensions for every screen.

## 6. Existing components to preserve and audit
- site header/footer and announcement bars;
- desktop hero and mobile reference home;
- category discovery, marketplace universe and category scenes;
- product card, mobile reference product card, grid, gallery and rails;
- cart, empty-cart illustration and checkout;
- search controls, delivery header and balance chip;
- dialogs, drawers, toasts and mobile bottom navigation.

Every interactive component needs a meaningful action, accessible name, loading/empty/error/success/disabled state, responsive treatment, correct locale/direction and data/authorization boundary.

## 7. Motion and effects
The source includes gradients, shadows, glass surfaces, shimmer, tickers and selected rail/hero motion. CSS provides fallbacks for missing backdrop-filter and reduced-transparency preferences. Some animated elements include reduced-motion handling. Do not add continuous motion to critical actions or interfere with vertical page scrolling.

## 8. Accessibility baseline
- 44 px minimum target from AGENTS.md.
- visible focus indicators and semantic controls;
- meaningful accessible names, labels and alternative text;
- keyboard support for menus, dialogs and galleries;
- sufficient contrast measured in rendered themes;
- no color-only status;
- RTL-aware number/email treatment;
- reduced-motion and reduced-transparency support.

No axe or screen-reader audit was executed during this documentation pass. Do not infer a current compliance grade.

## 9. Change precedence
Use the actual brand assets and source tokens first, then tested component invariants, then repository accessibility/responsive rules, then current docs. Old mockups and screenshots are references only. If live output differs from source, record URL, SHA, browser, viewport, locale, theme, screenshot and console/network evidence before editing.
