# Validation - uploaded baseline, 3 December 2026

## Passed in this session

- ZIP path traversal check and source inventory: 28 uploaded files.
- `npm ci --ignore-scripts --no-audit --no-fund`: installed 77 packages using the supplied lockfile.
- `npm run build`: TypeScript and Vite production build passed for the original upload and again after preview labels were added.
- Source audit: catalogue/filter/cart/identity/booking/3D implementation reviewed; limitations recorded in CURRENT_STATUS.md.
- Preview copy: added global demo notice, explicit local demo checkout confirmation and noindex metadata.

## Not verified

- No unit-test script or test suite exists in this upload; previous cart tests do not apply.
- Runtime browser, WebGL, camera/photo, responsive, keyboard, screen-reader and physical-device tests remain pending. Local Chromium launch failed because its binary is missing; a browser download was blocked with HTTP 403. No visual acceptance is claimed.
- Production JS bundle is approximately 895 kB before gzip (about 241 kB gzip); code splitting/lazy-loading 3D remains a performance task.
- Store contacts/hours, product claims/ratings, offers and operational services are not independently verified.
- No backend, live identity, payment, real order, appointment or courier integration exists to test.
- Vercel config is present; live deployment/domain/monitoring are not verified merely by importing it.

## Required next verification

Review desktop and 360/390/768px layouts, 200% zoom, search/no-results, variants, compare/shortlists, prescription modal, local cart/demo completion and storage recovery. Test camera permission denial, no WebGL, photo handling, snapshots, tracking fallback and camera shutdown. Perform supported-device/performance/privacy tests before approving 3D try-on. Use only fictitious customer details.

The old VALIDATION.md described a different implementation; its test results are superseded and must not be treated as passing this code.
