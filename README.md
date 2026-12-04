# Daynera by Pure Vision

Current baseline: `daynera-by-pure-vision-main.zip`, imported 3 December 2026 into `Haresh-Selvakumar/purevision`. This replaces the previous routed storefront. The previous version remains in Git history and on `backup/daynera-before-upload-2026-12-03`.

## Run

Node.js 24 and npm are used for the current validation/CI.

```sh
git clone https://github.com/Haresh-Selvakumar/purevision.git
cd purevision
npm ci
npm run dev
```

`npm run build` checks TypeScript and creates `dist/`. `npm run preview` serves that build locally. This upload has no unit-test script; the old cart tests targeted a removed implementation and no longer establish correctness here. CI runs the current build.

## Latest review - 4 December 2026

Main `3d3dbeb` includes the monochrome film campaign and editorial catalogue. Production currently runs newer feature commit `eaf72d6`, with further typography, card and dialog refinements. Both source builds pass; main CI passes and production is READY/HTTP 200. Reconcile these versions before the next app release. See [review findings](docs/REVIEW_2026-12-04.md). Browser/device acceptance remains pending.

## Current implementation

React 19, TypeScript, Vite 6, Three.js and Lucide icons; ordinary CSS. Navigation uses in-page anchors, not the previous `#/shop` route system. There is no commerce server, database, payment gateway, verified identity provider or booking integration.

- Film-led homepage with two looks, posters, playback controls and frame/fit/finish inspection; procedural 3D remains in the try-on studio.
- Eight illustrative product models with colourways, catalogue search/category/shape filters and sorting.
- Wishlist, compare (up to three), home-trial shortlist (up to three), prescription/lens configuration, cart and demo confirmation.
- 3D studio bust; camera/photo overlay; manual alignment and PD-scale controls; local snapshot export.
- Optional native `FaceDetector` bounding-box position adjustment where the browser supports it. No cross-browser landmark pose tracking, measured fit validation or SKU-specific 3D asset pipeline.
- Browser-only account/OTP/OAuth demonstrations, appointment form, Gold/exchange pricing and home-trial confirmation.

## Important boundaries

**This is an interactive prototype, not a live shop.** Password/OTP/OAuth screens do not verify an identity. Checkout generates a local random reference, clears the bag and does not charge, submit or persist an order on a server. Bookings and home trials do not reach the store. Never use real credentials, prescriptions, addresses or other personal information in demos.

The upload persists user/profile, prescription, booking, bag and shortlist data in localStorage. These are not secure accounts or protected health records. See `docs/CURRENT_STATUS.md` for production blockers. Product specifications, ratings, review counts, promotions and service promises are unverified sample content.

Store edit point: `src/data/storeInfo.ts`. Catalogue/lenses: `src/data/catalog.ts`. These replace `src/config/brand.ts` and `src/data/products.ts`. The supplied store details are retained from the archive, not independently confirmed. The current open/closed calculation uses the visitor's timezone.

## Team documents

- [Current status and blockers](docs/CURRENT_STATUS.md)
- [Updated checklist](docs/TEAM_CHECKLIST.md) and [fillable PDF](docs/Daynera_Team_Checklist.pdf)
- [Navigation map](docs/SITE_MAP.md)
- [Store setup](docs/STORE_SETUP.md)
- [3D and other assets](docs/ASSETS.md)
- [Validation and limitations](docs/VALIDATION.md)
- [Import and rollback](docs/IMPORT_NOTES.md)
- [Current frontend brief](Daynera_Frontend_Brief.md)

Work on branches and review changes before merging. Commit the lockfile, not dependencies/build output/secrets. Vercel production deployment and root response were verified on 4 December; release-source alignment and operational controls remain pending. A web manifest alone does not supply offline caching or prove an installable PWA.

