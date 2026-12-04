# Current status - reviewed 4 December 2026

Reviewed main `3d3dbeb` and deployed feature source `eaf72d6`. See [review findings](REVIEW_2026-12-04.md) and [validation](VALIDATION.md). This is not production acceptance or a security certification.

| Area | Current evidence | Status / remaining work |
| --- | --- | --- |
| Toolchain | React 19, TS, Vite, Three.js, Lucide; lockfile present | Build verified; runtime/CI results must be recorded |
| Frontend | Film hero, poster/playback/detail controls; editorial catalogue/services/store sections | Implemented prototype; newer deployed styling is not in main; runtime acceptance pending |
| Products | Eight hardcoded model records and colourways | No live stock or approved specs/photos |
| Cart | Full objects in localStorage; timestamp identity; frontend INR pricing | No server pricing/reservations; identical configurations are not merged; quantity/stock and storage validation needed |
| Checkout | Random `DYN-` ID; client state; clears bag | Demo only; no delivery checkout/payment/order database |
| Accounts | Local random IDs; generated displayed OTP; accepts local password form; simulated Google/Apple flow | Not authentication; replace with a verified provider/backend |
| Prescription | Lens/prescription form and localStorage | UI only; sensitive data lifecycle, optician verification and fulfilment not built |
| Bookings/trials | Local booking records and local confirmation | No staff scheduling, capacity, availability, serviceability or fulfilment integration |
| Promotions | Gold/BOGO/exchange frontend rules | Business approval, eligibility, membership and server rules pending |
| 3D studio | Procedural glasses/head, tint/fold/skin/face-shape controls | Built preview, not exact stock geometry |
| Camera/photo | Browser video/photo background and local snapshot | Manual alignment; optional FaceDetector face-box position tracking only |
| Production try-on | No landmark pose SDK, GLB manifest or asset admin | Partial prototype; cross-device pose/scale/occlusion, measured SKU calibration and privacy tests pending |
| Store | Hardcoded contacts/address/hours in storeInfo.ts | Owner confirmation needed; open status uses visitor timezone |
| Hosting | Vercel production READY; public root HTTP 200; main CI success | Deployment verified; branch/source alignment, full operations and custom domain pending |
| Privacy | Main requests Google Fonts; deployed source replaces them with a local Bodoni font and OFL notice | Version-dependent; network audit and sensitive-data lifecycle still pending |

## Immediate release action

Production runs `eaf72d6` from `feature/editorial-film`, while main is `3d3dbeb`. Reconcile via review before the next app release; a deployment success is not proof that main contains the visible refinements.

## Launch blockers

1. Integrate trusted catalogue, stock, checkout totals, order/payment/refund and fulfilment services.
2. Replace simulated identity flows; remove unsafe persistence of personal/prescription data and validate all restored storage.
3. Confirm real inventory, prices, claims, reviews, promotions, contacts and operational services with Pure Vision.
4. Complete supported-device 3D tracking and calibrated product assets; make limitations and fallbacks accurate.
5. Complete policies, backend access control, abuse protection, backup/recovery, notifications and support operations.
6. Complete browser/device/accessibility testing and a controlled live purchase/refund before accepting orders.

## Import adjustments

The uploaded feature code is retained. A global preview notice, explicit demo checkout copy and `noindex` metadata distinguish review from live commerce. Existing docs and build workflow are replaced to match this baseline. No backend or live service was added during import.

