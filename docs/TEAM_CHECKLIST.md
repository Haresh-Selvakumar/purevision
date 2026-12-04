# Daynera team checklist - v3.0, 4 December 2026

Reviewed main 3d3dbeb and production feature source eaf72d6. Source/hosting facts are version-specific. See REVIEW_2026-12-04.md.

## Status rules

Checked DEVELOPMENT evidence means the stated source/build/import fact was verified. It does not mean browser/device acceptance or production readiness. PARTIAL means code/config exists but the full launch task is incomplete. PENDING means unimplemented or no completion evidence. No launch task is checked from UI presence alone.

## Verified development evidence

- [x] **D01** Uploaded baseline extracted; safe paths and 28-file inventory checked.
- [x] **D02** Previous main preserved on backup/daynera-before-upload-2026-12-03.
- [x] **D03** Dependency installation completed from supplied lockfile.
- [x] **D04** Current main and deployed-source TypeScript/Vite builds passed.
- [x] **D05** Catalogue search/category/shape filters and sort implementation located.
- [x] **D06** Wishlist, compare and home-trial shortlist code reviewed.
- [x] **D07** Lens/prescription and local cart/demo-confirmation code reviewed.
- [x] **D08** Procedural Three.js frame/head studio implementation reviewed.
- [x] **D09** Camera/photo, manual controls and snapshot implementation reviewed.
- [x] **D10** Optional native face-box detection identified; limitations recorded.
- [x] **D11** Account, OTP/OAuth and booking simulations identified as local only.
- [x] **D12** Store/catalogue edit points documented for the new source structure.
- [x] **D13** Preview notice and local demo checkout boundary remain in source.
- [x] **D14** README, frontend brief, map, setup, assets and validation rewritten.
- [x] **D15** CI updated to use the actual build script; obsolete test claims removed.
- [x] **D16** Launch checklist refreshed; partial UI is not marked launch-ready.
- [x] **D17** Film hero, poster fallback and playback/detail controls reviewed.
- [x] **D18** Deployed typography/card/dialog refinements reviewed separately.
- [x] **D19** Current main GitHub Actions build run 6 verified successful.
- [x] **D20** Vercel production READY and public root HTTP 200 verified.
- [x] **D21** Main/production source mismatch documented for release follow-up.

## 01. Scope, ownership and decisions

Lead: business owner + project lead

Owner: ___ | Due: ___

- [ ] **B01 [PENDING] Confirm seller and brand.** Approve Daynera naming, Pure Vision attribution, legal seller and business details; complete brand/domain clearance.
- [ ] **B02 [PARTIAL] Confirm launch scope.** Approve real launch categories from the broader eyewear prototype. Include 3D virtual try-on for approved SKUs and agree supported devices.
  - Current evidence: Broader eyewear UI and partial 3D prototype exist; approve actual launch range.
- [ ] **B03 [PARTIAL] Choose commerce architecture.** Approve Shopify theme, custom frontend with managed commerce, or custom backend; document integration boundaries.
  - Current evidence: Vite/Three.js frontend exists; production commerce architecture unchosen.
- [ ] **B04 [PARTIAL] Approve business account ownership.** Name owners for domain, repository, hosting, payments, shipping and email; record recovery access securely.
  - Current evidence: GitHub/Vercel linkage confirmed; complete ownership/recovery register still pending.
- [ ] **B05 [PENDING] Approve money and policies.** Agree pricing, discount limits, shipping charges, pickup, returns, refunds, warranty and COD availability.
- [ ] **B06 [PENDING] Approve responsibilities and budget.** Separate Pure Vision operations from Marrow Tech delivery; approve build, maintenance, 3D asset and service costs.
- [ ] **B07 [PENDING] Create team task board.** Assign owner, due date, dependency and review evidence to each task ID in this checklist.
- [ ] **B08 [PENDING] Review seller and customer obligations.** Confirm applicable Indian tax, invoicing, disclosures, grievance and privacy requirements with appropriate advisers.
- [ ] **B09 [PARTIAL] Approve public content.** Confirm address, Maps link, contacts, hours and policies. Keep all these editable in one admin settings area.
  - Current evidence: Store fields supplied in source; owner approval and admin editing pending.
- [ ] **B10 [PENDING] Agree acceptance and launch authority.** Name business and technical reviewers; document release approval and who can pause checkout or try-on.

Use: each box is clickable in compatible PDF readers or printable. Owner/due fields apply to the workstream. Track task-specific assignees and evidence in your team board. A tick means implemented AND reviewed. Status labels reflect the 4 December source/deployment review; unverified launch work stays open.

## 02. Frontend: complete shopping flow

Lead: frontend developer + designer

Owner: ___ | Due: ___

- [ ] **F01 [PARTIAL] Approve responsive design system.** Use approved colours, spacing, typography, buttons and states; review mobile, tablet and desktop layouts.
  - Current evidence: Monochrome film layout on main; deployed typography differs; visual approval pending.
- [ ] **F02 [PARTIAL] Finish homepage and navigation.** Complete hero, collections, featured items, guides, Pure Vision section, footer, desktop menu and mobile drawer.
  - Current evidence: Film hero/details/navigation source reviewed; full destinations and runtime acceptance pending.
- [ ] **F03 [PARTIAL] Build catalogue and search.** Implement usable filters, sort, results count, pagination/load more, empty states and clear-filter actions.
  - Current evidence: Filter/search/sort code exists; runtime and results QA pending.
- [ ] **F04 [PARTIAL] Build product detail pages.** Show exact variant, accurate gallery, price, dimensions, materials, verified lens information and included items.
  - Current evidence: Catalogue/configurator exists; dedicated product routes and real assets pending.
- [ ] **F05 [PARTIAL] Connect variants and availability.** Update price, image and stock on selection; disable sold-out purchases; display try-on only for ready variants.
  - Current evidence: Colour/tint controls exist; no stock service or sold-out enforcement.
- [ ] **F06 [PARTIAL] Complete cart behaviour.** Merge identical variants, edit/remove quantities, persist item identifiers and revalidate prices/stock with backend.
  - Current evidence: Local bag exists; validated restore, merging and backend stock/pricing pending.
- [ ] **F07 [PENDING] Complete checkout.** Support guest contact/address entry, delivery or pickup, serviceability and an itemised final total before payment.
- [ ] **F08 [PARTIAL] Handle payment and order screens.** Provide pending, failed, retry and verified confirmation states; show secure tracking and support destinations.
  - Current evidence: Local demo confirmation only; no verified payment or tracking.
- [ ] **F09 [PARTIAL] Finish information pages.** Publish fit/lens guides, store location, FAQ, contact, delivery, returns, warranty, privacy and terms.
  - Current evidence: Store/services sections exist; complete approved guides/policies pending.
- [ ] **F10 [PARTIAL] Implement accessibility.** Check keyboard flow, focus, dialog trapping/restoration, labels, contrast, zoom and accessible status messages.
  - Current evidence: Playback controls/reduced-motion code exists; tab keyboard patterns and readability need QA.
- [ ] **F11 [PARTIAL] Handle loading and failures.** Add missing-page, slow-network, unavailable-product, expired-checkout and recoverable service-error states.
  - Current evidence: Camera fallback copy and empty catalogue exist; full recovery pending.
- [ ] **F12 [PARTIAL] Optimise and review content.** Set image dimensions and responsive sizes; lazy-load below fold; remove placeholders and unverified claims.
  - Current evidence: Film posters/fallback exist; provenance, runtime media QA and 3D splitting pending.

Completion evidence: reviewed desktop/mobile screenshots plus a working end-to-end shopping flow on staging. Customer accounts, wishlists and reviews need separate scope if included.

## 03. Backend: commerce and data

Lead: backend developer

Owner: ___ | Due: ___

- [ ] **BE01 [PENDING] Define schema and migrations.** Model products, variants, inventory, reservations, orders/items, payments/refunds, shipments, customers and audit events.
- [ ] **BE02 [PENDING] Implement catalogue APIs.** Return published products and valid variants; enforce schema validation and consistent error responses.
- [ ] **BE03 [PENDING] Calculate checkout totals.** Read trusted prices; validate coupons and calculate shipping/tax treatment in integer paise. Ignore browser totals.
- [ ] **BE04 [PENDING] Protect stock atomically.** Reserve stock with expiry; prevent simultaneous overselling; release abandoned reservations and reconcile late payments.
- [ ] **BE05 [PENDING] Create orders safely.** Use idempotency keys/constraints and store order-time item descriptions, prices, delivery and applicable policy versions.
- [ ] **BE06 [PENDING] Define state transitions.** Keep payment, order, fulfilment and refund states explicit; reject invalid transitions and record changes.
- [ ] **BE07 [PENDING] Implement payment endpoints.** Create provider orders, verify signatures/status/amount/currency and associate each payment with the intended order.
- [ ] **BE08 [PENDING] Process webhooks reliably.** Authenticate raw-body signatures; deduplicate events; tolerate retries/out-of-order delivery; record failures for replay.
- [ ] **BE09 [PENDING] Implement fulfilment integrations.** Connect serviceability, shipment/pickup status, tracking and cancellation without exposing service credentials.
- [ ] **BE10 [PENDING] Protect customer access.** Check ownership for every order/address action; secure guest tracking through verified or expiring access.
- [ ] **BE11 [PENDING] Run background tasks.** Retry transactional notifications and integrations; expire reservations; monitor failed jobs with an operational owner.
- [ ] **BE12 [PENDING] Define data lifecycle.** Document retention/deletion, access restrictions and redacted logs; add reconciliation exports and operational reports.

Managed commerce can supply many of these capabilities. Configure and verify them there; build only the integration gaps. Do not create a parallel source of truth for stock or orders.

## 04. Admin, catalogue and retail operations

Lead: store/catalogue owner + admin developer

Owner: ___ | Due: ___

- [ ] **A01 [PARTIAL] Create real product master.** Give each sellable variant a SKU, approved title, collection, colour, measurements, materials and supplier record.
  - Current evidence: Eight illustrative model records; actual master catalogue unapproved.
- [ ] **A02 [PARTIAL] Prepare accurate product assets.** Replace temporary product images; confirm photography/model rights; verify images match the exact stock variant.
  - Current evidence: Procedural SVG/3D exists; real photos and rights review pending.
- [ ] **A03 [PENDING] Verify lens and warranty claims.** Keep supporting evidence for UV/polarization/performance claims and approve care, included items and warranty wording.
- [ ] **A04 [PARTIAL] Set prices and opening inventory.** Record sell price, internal cost, approved discounts, quantity and packed weight/dimensions for each variant.
  - Current evidence: Sample prices/dimensions exist; no stock quantities or inventory service.
- [ ] **A05 [PENDING] Choose shared-stock process.** Synchronise shop/online stock or allocate a separate online pool; test in-store sales and stock adjustments.
- [ ] **A06 [PENDING] Build catalogue administration.** Create/edit/publish products, images, variants, stock and collections with validation and draft preview.
- [ ] **A07 [PENDING] Build order administration.** Search orders; review verified payment; pack, dispatch, cancel, mark pickup readiness and track exceptions.
- [ ] **A08 [PENDING] Build return/refund workflow.** Record request, eligibility, inspection, approval and refund result; restock only after inspection.
- [ ] **A09 [PARTIAL] Build content and settings controls.** Edit homepage content, store contacts/hours, policies and support links; protect sensitive settings changes.
  - Current evidence: Source configuration exists; no staff admin/content editor.
- [ ] **A10 [PENDING] Set staff roles and audit trail.** Separate catalogue, support, fulfilment and refund permissions; log important changes with actor/time.
- [ ] **A11 [PENDING] Prepare store operating procedures.** Document receiving stock, damage, low stock, packing, invoices, daily reconciliation and support escalation.
- [ ] **A12 [PENDING] Prepare support and reporting.** Provide customer templates and ownership; report sales, refunds, stock movement and payment discrepancies.

Completion evidence: a staff member can publish a product, process an order, handle a return and update store details without developer assistance.

## 05. 3D try-on: assets and frontend

Lead: 3D artist + frontend/AR developer

Owner: ___ | Due: ___

- [ ] **T01 [PARTIAL] Choose build or SDK approach.** Compare a custom face-tracking/rendering implementation with a vendor proof of concept; review pricing, rights and browser support.
  - Current evidence: Custom Three.js prototype exists; production tracking/SDK decision pending.
- [ ] **T02 [PARTIAL] Build one real-frame prototype.** Prove tracking, visual quality and mobile performance with one measured product before modelling the catalogue.
  - Current evidence: Procedural preview exists; no measured real-frame proof of concept.
- [ ] **T03 [PARTIAL] Create accurate 3D models.** Produce GLB/glTF or SDK-required assets matching geometry, frame colour, lens appearance and measured dimensions.
  - Current evidence: Shape rigs exist; no accurate SKU-specific 3D assets.
- [ ] **T04 [PARTIAL] Standardise model coordinates.** Set units, scale, origin, bridge anchor and orientation; include alignment metadata and per-model calibration.
  - Current evidence: Manual offsets/PD scaling exist; measured anchor calibration pending.
- [ ] **T05 [PARTIAL] Optimise and approve assets.** Reduce polygons/textures; verify materials, compression and licensing; compare front, side and three-quarter views to the product.
  - Current evidence: Procedural materials exist; asset budgets and real-product approval pending.
- [ ] **T06 [PARTIAL] Build camera entry and controls.** Explain camera use before requesting video permission; start only on action; include clear close and retry controls.
  - Current evidence: Camera mode requests video only; controls exist; UX/device tests pending.
- [ ] **T07 [PARTIAL] Implement face pose tracking.** Map face landmarks/pose to the model; handle rotation, mirroring, smoothing, confidence and loss of tracking.
  - Current evidence: Optional FaceDetector position only; landmark pose/rotation unavailable.
- [ ] **T08 [PARTIAL] Implement realistic rendering.** Calibrate scale and bridge position; handle face occlusion, temples and lens transparency without misleading fit accuracy.
  - Current evidence: Manual scale/tilt and transparency; calibrated fit/face occlusion pending.
- [ ] **T09 [PARTIAL] Connect variant selection.** Switch to the matching 3D asset/material for each SKU; preserve selected product/variant when adding to cart.
  - Current evidence: Frame/colour/tint props connect to configurator; real SKU QA pending.
- [ ] **T10 [PARTIAL] Handle camera and device failures.** Support denied permission, no camera, multiple/no faces, unsupported graphics and tracking loss with useful fallback.
  - Current evidence: Camera fallback exists; explicit WebGL construction recovery missing.
- [ ] **T11 [PARTIAL] Load and clean up responsibly.** Load tracking/3D code on demand; throttle inference; release models, renderer and camera tracks on exit.
  - Current evidence: Tracks/renderer cleanup exists; photo URLs lack revoke path; eager 3D remains.
- [ ] **T12 [PARTIAL] Explain preview limitations.** State that appearance is approximate; retain measured size guidance. Do not claim clinical, prescription or exact fit assessment.
  - Current evidence: Manual preview exists; replace exact-fit/AI implication and validate wording.

A rotatable 3D product viewer and a flat image overlay do not satisfy this scope. A monocular camera preview does not establish exact physical fit or pupillary distance without a separately validated calibration method.

## 06. 3D try-on: backend, privacy and QA

Lead: backend developer + QA + privacy reviewer

Owner: ___ | Due: ___

- [ ] **TB01 [PARTIAL] Define asset manifest.** Store SKU mapping, asset/version URL, dimensions, calibration, material options, approval status and availability.
  - Current evidence: Local model records exist; no asset/version/calibration publishing manifest.
- [ ] **TB02 [PENDING] Build admin publishing workflow.** Upload, validate, preview, approve and publish assets; keep version rollback and an audit trail.
- [ ] **TB03 [PENDING] Configure storage and delivery.** Use controlled asset storage, correct MIME/CORS/cache settings and versioned CDN URLs; validate asset size and structure.
- [ ] **TB04 [PENDING] Protect vendor credentials.** Keep privileged keys on the server; restrict public SDK keys by allowed origin where supported; monitor quotas and bills.
- [ ] **TB05 [PARTIAL] Approve camera-data architecture.** Prefer local browser processing. Document vendor processing and network transfers; never promise local-only before verification.
  - Current evidence: No application upload API found; network/vendor privacy audit pending.
- [ ] **TB06 [PARTIAL] Verify privacy behaviour.** Do not upload/store video, face landmarks or biometric templates in the planned local-processing flow; inspect network/logs.
  - Current evidence: Camera/photo processing is local in source; network/log checks pending.
- [ ] **TB07 [PENDING] Exclude camera surfaces from recording.** Disable session-replay capture and screenshots of the try-on area; keep images and facial data out of telemetry/errors.
- [ ] **TB08 [PENDING] Review SDK terms and disclosures.** Confirm commercial use, asset ownership, retention, subprocessors, data locations and required privacy wording.
- [ ] **TB09 [PENDING] Test face alignment and recovery.** Review diverse face shapes/skin tones, lighting, head turns, glasses already worn, face loss and multiple faces.
- [ ] **TB10 [PENDING] Test supported device matrix.** Record results on target Android Chrome, iPhone Safari and desktop browsers; include a lower-performance phone.
- [ ] **TB11 [PENDING] Agree measurable performance gates.** Record supported devices, asset-load budget and tracking FPS target before sign-off; example target: 24 FPS on agreed phones.
- [ ] **TB12 [PARTIAL] Add rollout and failure controls.** Track non-identifying start/failure/cart events; provide per-product enablement and a global kill switch; keep shopping usable.
  - Current evidence: No global try-on kill switch or production monitoring.

Try-on release gate: approved SKU assets, stable tracking on agreed devices, working fallback, correct camera shutdown and verified privacy behaviour. Optional snapshot/share needs separate consent and retention design before implementation.

## 07. Payments, shipping and communication

Lead: payments developer + fulfilment owner

Owner: ___ | Due: ___

- [ ] **P01 [PENDING] Complete payment onboarding.** Verify business account, bank settlement details and approved methods; keep sandbox and live credentials separate.
- [ ] **P02 [PENDING] Verify payment end to end.** Check signatures and captured/paid state; match amount, currency and order; never dispatch based only on a browser success page.
- [ ] **P03 [PENDING] Test payment exceptions.** Cover pending/failure, customer retries, abandoned pages, delayed notifications, duplicate events and reconciliation.
- [ ] **P04 [PENDING] Test refunds and settlement.** Complete full/partial refunds where offered; track result, fees and daily gateway/order/bank discrepancies.
- [ ] **P05 [PENDING] Configure delivery coverage.** Set serviceable PIN codes, charges, weight/dimension rules and honest dispatch/delivery messaging.
- [ ] **P06 [PENDING] Connect shipments and tracking.** Create/record shipment, label and tracking; process shipment events safely and display current customer status.
- [ ] **P07 [PARTIAL] Prepare packing and pickup.** Approve packaging/invoice process; define pickup-ready and collection verification without exposing customer details.
  - Current evidence: Local pickup/store copy only; no real packing/pickup workflow.
- [ ] **P08 [PENDING] Handle delivery exceptions.** Define failed delivery, damaged/lost shipment, return-to-origin and customer escalation responsibilities.
- [ ] **P09 [PENDING] Configure COD if approved.** Define verification, eligibility, failed-delivery costs and courier remittance reconciliation; otherwise keep COD disabled.
- [ ] **P10 [PENDING] Configure transactional email.** Authenticate sending domain; deliver order, dispatch, pickup, cancellation and refund notices; monitor failed delivery.
- [ ] **P11 [PARTIAL] Configure support channels.** Verify phone/email/WhatsApp links; publish staffed hours; assign owner and escalation for each issue type.
  - Current evidence: Contact links exist; approval and staffed support process pending.
- [ ] **P12 [PENDING] Separate marketing consent.** Keep promotional opt-in separate from order messages; configure unsubscribe and WhatsApp automation only when approved.

Completion evidence: one sandbox order reaches each supported fulfilment state; a controlled live purchase and refund are required again before launch.

## 08. Security, policies and data protection

Lead: security/technical reviewer + business owner

Owner: ___ | Due: ___

- [ ] **S01 [PENDING] Secure privileged access.** Enable MFA, individual staff accounts, least privilege and recovery controls for admin, hosting, domain and payment accounts.
- [ ] **S02 [PENDING] Test object-level authorisation.** Attempt cross-customer order/address access and restricted staff operations; deny access on the server.
- [ ] **S03 [PENDING] Secure sessions and endpoints.** Use appropriate secure cookie/session settings, expiry, CSRF protection where applicable and narrow CORS rules.
- [ ] **S04 [PENDING] Validate inputs and uploads.** Validate request schemas; parameterise queries; escape/sanitise content; restrict file size/type and storage permissions.
- [ ] **S05 [PENDING] Prevent abuse.** Rate-limit login/OTP, tracking, checkout and sensitive APIs; set attempt limits and monitor suspicious activity.
- [ ] **S06 [PARTIAL] Protect secrets.** Use managed server secrets; scan repository/builds; rotate leaked keys; never put private gateway or database keys in frontend.
  - Current evidence: Environment files ignored; secret handling/security scan still pending.
- [ ] **S07 [PENDING] Review dependencies and headers.** Patch relevant vulnerabilities; remove unused SDKs; apply tested CSP and other security headers compatible with checkout/try-on.
- [ ] **S08 [PARTIAL] Minimise and protect customer data.** Limit collection/access, redact logs, encrypt transport and configure provider storage protections; document retention/deletion.
  - Current evidence: Profiles/prescriptions/bookings/cart persist locally; redesign before launch.
- [ ] **S09 [PENDING] Publish approved policies.** Complete seller/contact disclosures, terms, privacy, shipping, cancellation, returns, refunds and warranty; obtain business review.
- [ ] **S10 [PENDING] Review tracking and consent.** Inventory analytics/scripts; configure consent appropriately; exclude customer/payment/face data and camera session recording.
- [ ] **S11 [PENDING] Prepare incident response.** Name responders; document service pause, key rotation, investigation, recovery and notification decision process.
- [ ] **S12 [PENDING] Verify recovery and restrictions.** Restore a backup in isolation; check private storage/database access; record security test evidence and fix launch blockers.

Policies must reflect actual operations and applicable requirements. HTTPS, a WAF or a payment provider does not replace application access control and business-logic testing.

## 09. Hosting, deployment, SEO and monitoring

Lead: DevOps/full-stack developer + growth owner

Owner: ___ | Due: ___

- [ ] **H01 [PARTIAL] Configure domain and HTTPS.** Set business-owned DNS, canonical www/non-www redirects, certificates, renewal and account recovery.
  - Current evidence: Vercel production HTTPS/HSTS root responds 200; custom domain/renewal register pending.
- [ ] **H02 [PENDING] Separate environments.** Isolate development, staging and production data/keys; protect staging access and prevent public search indexing.
- [ ] **H03 [PENDING] Provision required services.** Configure frontend/backend, database, image/3D storage, CDN and jobs; document integration owners.
- [ ] **H04 [PARTIAL] Configure deployment pipeline.** Run meaningful checks/builds; manage migrations; restrict production access; keep tested deployment rollback.
  - Current evidence: Main CI and Vercel builds pass; production eaf72d6 differs from main 3d3dbeb; reconcile.
- [ ] **H05 [PENDING] Configure backups.** Define schedule/retention and recovery objectives; keep off-service recovery options where appropriate; test restore.
- [ ] **H06 [PENDING] Set operational alerts.** Monitor uptime, application errors, payment/webhook failures, stock discrepancies, email and background jobs.
- [ ] **H07 [PENDING] Set cost and renewal controls.** Track hosting, storage/3D bandwidth, SDK usage, gateway, shipping and email costs; set spend/quota alerts.
- [ ] **H08 [PARTIAL] Optimise storefront delivery.** Compress assets, configure cache invalidation, responsive images and code splitting; lazy-load try-on and its models.
  - Current evidence: JS about 886 kB / 239 kB gzip plus films; lazy 3D/device budgets pending.
- [ ] **H09 [PARTIAL] Finish technical SEO.** Set titles, descriptions, canonicals, sitemap, robots and accurate product structured data; remove staging restrictions at launch.
  - Current evidence: Live HTTP response retains preview noindex; production SEO/routes remain pending.
- [ ] **H10 [PENDING] Configure discovery.** Verify Search Console, social previews and consistent store information; test shared product links and direct routes.
- [ ] **H11 [PENDING] Configure clean analytics.** Track views, cart, checkout and verified purchases without duplicates; record try-on usage/failures without facial data.
- [ ] **H12 [PARTIAL] Prepare handover documentation.** Document architecture, environments, release/rollback, integrations, renewal register and secure credential handover.
  - Current evidence: Review/status/validation docs current; complete operations handover still pending.

Completion evidence: reproducible staging/production deployment, visible alerts, restore/rollback records and a named maintainer. A successful build alone is not launch approval.

## 10. Launch acceptance and ongoing ownership

Lead: QA + business owner + technical lead

Owner: ___ | Due: ___

- [ ] **L01 [PENDING] Verify complete shopping journeys.** Test mobile/desktop, keyboard access, product variants, guest checkout, delivery/pickup, notifications and secure tracking.
- [ ] **L02 [PENDING] Verify money and stock edge cases.** Test final-unit concurrency, browser price tampering, duplicate checkout/payment events, pending payments and reservation expiry.
- [ ] **L03 [PENDING] Verify support and fulfilment.** Have staff process a real workflow: pack, dispatch/pickup, delivery exception, cancellation, return, inspection and refund.
- [ ] **L04 [PENDING] Verify 3D try-on release gate.** Approve model-to-SKU accuracy, variant/cart continuity, face tracking, device matrix, privacy checks and performance evidence.
- [ ] **L05 [PENDING] Verify try-on failure and exit.** Deny camera access, lose tracking, block asset load and close the feature; confirm useful fallback and camera shutdown.
- [ ] **L06 [PENDING] Verify security and recovery.** Complete access-control tests, private-data checks, backup restore and deployment rollback; resolve release-blocking findings.
- [ ] **L07 [PARTIAL] Remove prototype content.** Replace sample products/prices and temporary contact details; confirm final imagery, availability, claims and policies.
  - Current evidence: Demo notice added; sample claims/content still need replacement.
- [ ] **L08 [PENDING] Complete controlled live transaction.** Place a live purchase, verify order/stock/notification/settlement records, then complete and reconcile a refund.
- [ ] **L09 [PENDING] Train and hand over.** Staff demonstrate catalogue/order/support tasks; confirm recovery access, guides and maintenance responsibilities.
- [ ] **L10 [PENDING] Approve and monitor launch.** Record business and technical sign-off; review payments, failed jobs, stock and try-on failures closely during initial launch.
- [ ] **L11 [PENDING] Schedule maintenance.** Assign daily order/reconciliation checks, routine stock/content reviews, dependency updates and periodic recovery/access reviews.
- [ ] **L12 [PARTIAL] Record deferred scope explicitly.** Record which account, review, loyalty and prescription capabilities are production scope. 3D try-on is included; any deferral needs approval.
  - Current evidence: Scope recorded; business approval for deferrals remains required.

Sign-off: Business __________________  Technical __________________  QA __________________  Date __________
Evidence: attach test results and unresolved/deferred items to the release record.
