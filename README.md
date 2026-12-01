# Daynera by Pure Vision

Private React + TypeScript + Vite eyewear design prototype. Colourful campaign photography, compact navigation, responsive layouts and purposeful Motion animations. Daynera remains a provisional name.

## Run locally

Requires Node.js 22.12+ and npm (CI uses Node 24).

```sh
git clone -b feature/daynera-homepage https://github.com/Haresh-Selvakumar/purevision.git
cd purevision
npm ci
npm run dev
```

Open the local URL printed by Vite. The feature work is in pull request #1 until reviewed and merged.

```sh
npm test
npm run build
npm run preview
```

## Included

- Full-width colour campaign hero, tighter spacing, central wordmark, desktop shop menu and mobile navigation.
- Search, collection/shape/fit/price filters, sorting and zero-result states.
- Eight sample colour variants, product pages, colour selection, sold-out states, wishlist.
- Persistent demo bag with stock limits, quantities, removal and integer-paise totals.
- Demo checkout with native contact/address validation and a local confirmation. No real order or payment is created; contact details are not persisted or sent.
- Store page ready for address, hours, call, WhatsApp, email and verified Google Maps links.
- Fit, lens/tint, buying and care guides; story, help/FAQ, contact, privacy/terms and policy-status pages.
- Honest account and tracking status pages. Backend accounts, live tracking, appointments and payments are not connected.

**Add your shop details in [`src/config/brand.ts`](src/config/brand.ts).** Follow [`docs/STORE_SETUP.md`](docs/STORE_SETUP.md).

See [`docs/SITE_MAP.md`](docs/SITE_MAP.md) for all routes, menus, customer journeys and the Lenskart-inspired feature map. See [`docs/ASSETS.md`](docs/ASSETS.md) for image provenance.

## Routes

Hash routes (`#/shop`, `#/stores`, etc.) work after reload on a static host without a server fallback. This is a prototype routing choice; production SEO routes and server-backed commerce need a later hosting/backend implementation. No deployment has been configured.

## Team workflow

Invite teammates from repository Settings → Collaborators, using individual GitHub accounts. Create a branch per task, push it and open a pull request into `main`. Another teammate should review before merging. Split work by components/pages to reduce conflicts. The build workflow runs unit tests and the production build on pull requests and pushes to main.

Commit the lockfile. Never commit keys, `.env` secrets, `node_modules` or build output. API keys for external coding tools belong in those tools, never in the frontend.

## Launch readiness

All stock, prices, fit labels and frames are sample data. Campaign imagery is illustrative; use matching stock photos before launch. Exact measurements, lens specifications, services, business identity and shop policies await confirmation. The prototype is not a live store and must not accept orders until those details and the required backend integrations are ready.
