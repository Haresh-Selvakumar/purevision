# Validation — 1 December 2026

## Passed

- `npm test`: 8 bag-domain tests covering invalid persisted data, stale/sold-out IDs, positive integer quantities, duplicate merging, variant identity, stock caps, removal and integer-paise subtotal calculation.
- `npm run build`: strict TypeScript checking and production Vite build.
- Desktop browser review: colour hero/header composition; shop menu → Round filter; product navigation; wishlist toggle; bag addition, quantity and subtotal; delivery checkout required-field validation and local demo completion.
- Store page: honest empty configuration state with no active fake directions/contact destinations.
- Responsive review through actual 360×800, 390×844 and 768×1024 iframe viewports. No document-width overflow on the two mobile homepage views or the tested 390px catalogue with filters open.
- Mobile menu → catalogue navigation, filters, zero-search-results message and Clear filters recovery.
- All 18 distinct footer destinations opened and rendered their page heading without desktop horizontal overflow.
- Browser zoom at 200%: responsive navigation and no horizontal document overflow.
- Search returned the Cobalt variant. A subsequent adjustment makes Escape close the dialog before the native search input clears its value.

## Limits

This is desktop-browser/iframe layout verification, not physical-device testing. A comprehensive screen-reader audit and reduced-motion-device verification remain pending. The bundler emits non-fatal `use client` directive warnings from Motion in this client-only application. No backend, live payment, real order, appointment, geolocation or actual store contact destination was tested because those are not connected/configured.

Product imagery remains a placeholder by explicit user direction. It is not a blocker for reviewing layout/navigation; matching actual stock imagery is required before launch.
