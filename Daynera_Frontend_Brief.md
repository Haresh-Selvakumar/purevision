# Daynera frontend brief - current uploaded baseline

Updated 4 December 2026 after reviewing main `3d3dbeb` and deployed feature source `eaf72d6`. Supersedes the earlier homepage-only and hash-routed briefs. The current baseline is the user-supplied `daynera-by-pure-vision-main.zip`, not the previous implementation.

## Direction and scope

Lead with a monochrome campaign film, a large serif Daynera wordmark and readable sans-serif controls. The frame collection follows the hero, then the 3D studio, services and store story. Keep product illustrations replaceable.

To replace a campaign look, update its MP4 and WebP poster in `public/films`. Frame assignments are in `src/components/CampaignHero.tsx`. Temporary editorial footage comes from [RDNE Stock project](https://www.pexels.com/video/a-man-wearing-sunglasses-7148230/) and [Ron Lach](https://www.pexels.com/video/a-model-wearing-sunglasses-in-a-dark-room-9759850/). The catalogue and studio show the selected sample finish.

The prototype includes eyeglasses, sunglasses, computer/blue-cut, reading and kids categories. This UI scope does not authorise real inventory, medical services or commercial offers. The business must approve the launch range and operations.

## Actual architecture

React + TypeScript + Vite + Three.js + Lucide. CSS in `src/styles/tokens.css` and `src/styles/app.css`. `src/App.tsx` owns browser state. Catalogue/lenses live in `src/data/catalog.ts`; store data in `src/data/storeInfo.ts`. The site is a single page with section anchors and dialogs; there is no production commerce backend or router.

## 3D virtual try-on is included

`VirtualTryOnStudio.tsx` offers a studio head, camera and photo backgrounds, procedural frame meshes, manual adjustment, tint/colour selection and snapshot export. Optional browser-native `FaceDetector` adjusts position from a face box. This is partial try-on, not validated cross-browser landmark tracking or exact fit/PD measurement. A manual PD slider is user input, not automatic measurement.

Remaining work includes accurate measured SKU assets/calibration, stable head pose and occlusion, browser/device validation, failure handling, lazy loading and performance, privacy verification, controlled asset publishing and rollout controls. Do not mark production 3D try-on complete because WebGL renders glasses.

## Demo and data rules

Keep the visible prototype notice. Account screens are local simulations, checkout is local, and service forms do not reach staff. Do not imply identity verification, confirmed orders, real appointments or delivery. No real user information should be entered during reviews. localStorage currently contains profile, prescription, booking and cart data; secure/minimise this before launch. Document these limitations until fixed.

Treat supplied reviews, ratings, materials, lens claims, offers, opening hours and contacts as unverified until the owner approves them. Retain configurable source fields and replace sample values before launch. No private API key belongs in a browser bundle.

## Acceptance and next work

Use `docs/TEAM_CHECKLIST.md` as the implementation/launch task register. Its statuses separate checked development evidence from partial or pending launch requirements. Run `npm ci` and `npm run build`; record new desktop/mobile, camera, photo, keyboard and device results in `docs/VALIDATION.md`. Old validation does not carry over to this replacement.

No unit-test script is included. Add meaningful integration and commerce tests as those features are implemented. Do not claim a production launch, security audit, measured fit, real payment or store booking from the current frontend.


## Review status

Main CI, both source builds and production READY/root HTTP 200 were verified. Browser/device acceptance remains pending. See docs/REVIEW_2026-12-04.md for findings and version-specific evidence. The checklist is v3.0 and retains the original 118 launch task IDs.
