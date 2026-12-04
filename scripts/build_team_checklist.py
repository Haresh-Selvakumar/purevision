from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from pypdf import PdfReader
import fitz

ROOT=Path(__file__).resolve().parents[1]
(ROOT/'tmp/pdfs').mkdir(parents=True,exist_ok=True)
OUT=ROOT/'docs/Daynera_Team_Checklist.pdf'
GREEN=HexColor('#174E45'); INK=HexColor('#19302D'); MUTED=HexColor('#526762'); LINE=HexColor('#D8E3DF')
pages=[
('01','Scope, ownership and decisions','Lead: business owner + project lead','Approve the operating model before production integrations begin.',[
('B01','Confirm seller and brand','Approve Daynera naming, Pure Vision attribution, legal seller and business details; complete brand/domain clearance.'),
('B02','Confirm launch scope','List launch collections and products. Include 3D virtual try-on for approved SKUs; define the supported device range.'),
('B03','Choose commerce architecture','Approve Shopify theme, custom frontend with managed commerce, or custom backend; document integration boundaries.'),
('B04','Approve business account ownership','Name owners for domain, repository, hosting, payments, shipping and email; record recovery access securely.'),
('B05','Approve money and policies','Agree pricing, discount limits, shipping charges, pickup, returns, refunds, warranty and COD availability.'),
('B06','Approve responsibilities and budget','Separate Pure Vision operations from Marrow Tech delivery; approve build, maintenance, 3D asset and service costs.'),
('B07','Create team task board','Assign owner, due date, dependency and review evidence to each task ID in this checklist.'),
('B08','Review seller and customer obligations','Confirm applicable Indian tax, invoicing, disclosures, grievance and privacy requirements with appropriate advisers.'),
('B09','Approve public content','Confirm address, Maps link, contacts, hours and policies. Keep all these editable in one admin settings area.'),
('B10','Agree acceptance and launch authority','Name business and technical reviewers; document release approval and who can pause checkout or try-on.'),
], 'Use: each box is clickable in compatible PDF readers or printable. Owner/due fields apply to the workstream. Track task-specific assignees and evidence in your team board. A tick means implemented AND reviewed. Status labels reflect the 4 December source/deployment review; unverified launch work stays open.'),
('02','Frontend: complete shopping flow','Lead: frontend developer + designer','Deliver the approved Daynera design consistently across mobile and desktop.',[
('F01','Approve responsive design system','Use approved colours, spacing, typography, buttons and states; review mobile, tablet and desktop layouts.'),
('F02','Finish homepage and navigation','Complete hero, collections, featured items, guides, Pure Vision section, footer, desktop menu and mobile drawer.'),
('F03','Build catalogue and search','Implement usable filters, sort, results count, pagination/load more, empty states and clear-filter actions.'),
('F04','Build product detail pages','Show exact variant, accurate gallery, price, dimensions, materials, verified lens information and included items.'),
('F05','Connect variants and availability','Update price, image and stock on selection; disable sold-out purchases; display try-on only for ready variants.'),
('F06','Complete cart behaviour','Merge identical variants, edit/remove quantities, persist item identifiers and revalidate prices/stock with backend.'),
('F07','Complete checkout','Support guest contact/address entry, delivery or pickup, serviceability and an itemised final total before payment.'),
('F08','Handle payment and order screens','Provide pending, failed, retry and verified confirmation states; show secure tracking and support destinations.'),
('F09','Finish information pages','Publish fit/lens guides, store location, FAQ, contact, delivery, returns, warranty, privacy and terms.'),
('F10','Implement accessibility','Check keyboard flow, focus, dialog trapping/restoration, labels, contrast, zoom and accessible status messages.'),
('F11','Handle loading and failures','Add missing-page, slow-network, unavailable-product, expired-checkout and recoverable service-error states.'),
('F12','Optimise and review content','Set image dimensions and responsive sizes; lazy-load below fold; remove placeholders and unverified claims.'),
], 'Completion evidence: reviewed desktop/mobile screenshots plus a working end-to-end shopping flow on staging. Customer accounts, wishlists and reviews need separate scope if included.'),
('03','Backend: commerce and data','Lead: backend developer','Keep money, stock, permissions and order state authoritative on the server.',[
('BE01','Define schema and migrations','Model products, variants, inventory, reservations, orders/items, payments/refunds, shipments, customers and audit events.'),
('BE02','Implement catalogue APIs','Return published products and valid variants; enforce schema validation and consistent error responses.'),
('BE03','Calculate checkout totals','Read trusted prices; validate coupons and calculate shipping/tax treatment in integer paise. Ignore browser totals.'),
('BE04','Protect stock atomically','Reserve stock with expiry; prevent simultaneous overselling; release abandoned reservations and reconcile late payments.'),
('BE05','Create orders safely','Use idempotency keys/constraints and store order-time item descriptions, prices, delivery and applicable policy versions.'),
('BE06','Define state transitions','Keep payment, order, fulfilment and refund states explicit; reject invalid transitions and record changes.'),
('BE07','Implement payment endpoints','Create provider orders, verify signatures/status/amount/currency and associate each payment with the intended order.'),
('BE08','Process webhooks reliably','Authenticate raw-body signatures; deduplicate events; tolerate retries/out-of-order delivery; record failures for replay.'),
('BE09','Implement fulfilment integrations','Connect serviceability, shipment/pickup status, tracking and cancellation without exposing service credentials.'),
('BE10','Protect customer access','Check ownership for every order/address action; secure guest tracking through verified or expiring access.'),
('BE11','Run background tasks','Retry transactional notifications and integrations; expire reservations; monitor failed jobs with an operational owner.'),
('BE12','Define data lifecycle','Document retention/deletion, access restrictions and redacted logs; add reconciliation exports and operational reports.'),
], 'Managed commerce can supply many of these capabilities. Configure and verify them there; build only the integration gaps. Do not create a parallel source of truth for stock or orders.'),
('04','Admin, catalogue and retail operations','Lead: store/catalogue owner + admin developer','Let staff operate the shop without code changes and without sharing admin logins.',[
('A01','Create real product master','Give each sellable variant a SKU, approved title, collection, colour, measurements, materials and supplier record.'),
('A02','Prepare accurate product assets','Replace temporary product images; confirm photography/model rights; verify images match the exact stock variant.'),
('A03','Verify lens and warranty claims','Keep supporting evidence for UV/polarization/performance claims and approve care, included items and warranty wording.'),
('A04','Set prices and opening inventory','Record sell price, internal cost, approved discounts, quantity and packed weight/dimensions for each variant.'),
('A05','Choose shared-stock process','Synchronise shop/online stock or allocate a separate online pool; test in-store sales and stock adjustments.'),
('A06','Build catalogue administration','Create/edit/publish products, images, variants, stock and collections with validation and draft preview.'),
('A07','Build order administration','Search orders; review verified payment; pack, dispatch, cancel, mark pickup readiness and track exceptions.'),
('A08','Build return/refund workflow','Record request, eligibility, inspection, approval and refund result; restock only after inspection.'),
('A09','Build content and settings controls','Edit homepage content, store contacts/hours, policies and support links; protect sensitive settings changes.'),
('A10','Set staff roles and audit trail','Separate catalogue, support, fulfilment and refund permissions; log important changes with actor/time.'),
('A11','Prepare store operating procedures','Document receiving stock, damage, low stock, packing, invoices, daily reconciliation and support escalation.'),
('A12','Prepare support and reporting','Provide customer templates and ownership; report sales, refunds, stock movement and payment discrepancies.'),
], 'Completion evidence: a staff member can publish a product, process an order, handle a return and update store details without developer assistance.'),
('05','3D try-on: assets and frontend','Lead: 3D artist + frontend/AR developer','Included workstream: live camera-based 3D eyewear overlay for approved launch products.',[
('T01','Choose build or SDK approach','Compare a custom face-tracking/rendering implementation with a vendor proof of concept; review pricing, rights and browser support.'),
('T02','Build one real-frame prototype','Prove tracking, visual quality and mobile performance with one measured product before modelling the catalogue.'),
('T03','Create accurate 3D models','Produce GLB/glTF or SDK-required assets matching geometry, frame colour, lens appearance and measured dimensions.'),
('T04','Standardise model coordinates','Set units, scale, origin, bridge anchor and orientation; include alignment metadata and per-model calibration.'),
('T05','Optimise and approve assets','Reduce polygons/textures; verify materials, compression and licensing; compare front, side and three-quarter views to the product.'),
('T06','Build camera entry and controls','Explain camera use before requesting video permission; start only on action; include clear close and retry controls.'),
('T07','Implement face pose tracking','Map face landmarks/pose to the model; handle rotation, mirroring, smoothing, confidence and loss of tracking.'),
('T08','Implement realistic rendering','Calibrate scale and bridge position; handle face occlusion, temples and lens transparency without misleading fit accuracy.'),
('T09','Connect variant selection','Switch to the matching 3D asset/material for each SKU; preserve selected product/variant when adding to cart.'),
('T10','Handle camera and device failures','Support denied permission, no camera, multiple/no faces, unsupported graphics and tracking loss with useful fallback.'),
('T11','Load and clean up responsibly','Load tracking/3D code on demand; throttle inference; release models, renderer and camera tracks on exit.'),
('T12','Explain preview limitations','State that appearance is approximate; retain measured size guidance. Do not claim clinical, prescription or exact fit assessment.'),
], 'A rotatable 3D product viewer and a flat image overlay do not satisfy this scope. A monocular camera preview does not establish exact physical fit or pupillary distance without a separately validated calibration method.'),
('06','3D try-on: backend, privacy and QA','Lead: backend developer + QA + privacy reviewer','Enable only approved assets; verify the real camera-data path and acceptable device performance.',[
('TB01','Define asset manifest','Store SKU mapping, asset/version URL, dimensions, calibration, material options, approval status and availability.'),
('TB02','Build admin publishing workflow','Upload, validate, preview, approve and publish assets; keep version rollback and an audit trail.'),
('TB03','Configure storage and delivery','Use controlled asset storage, correct MIME/CORS/cache settings and versioned CDN URLs; validate asset size and structure.'),
('TB04','Protect vendor credentials','Keep privileged keys on the server; restrict public SDK keys by allowed origin where supported; monitor quotas and bills.'),
('TB05','Approve camera-data architecture','Prefer local browser processing. Document vendor processing and network transfers; never promise local-only before verification.'),
('TB06','Verify privacy behaviour','Do not upload/store video, face landmarks or biometric templates in the planned local-processing flow; inspect network/logs.'),
('TB07','Exclude camera surfaces from recording','Disable session-replay capture and screenshots of the try-on area; keep images and facial data out of telemetry/errors.'),
('TB08','Review SDK terms and disclosures','Confirm commercial use, asset ownership, retention, subprocessors, data locations and required privacy wording.'),
('TB09','Test face alignment and recovery','Review diverse face shapes/skin tones, lighting, head turns, glasses already worn, face loss and multiple faces.'),
('TB10','Test supported device matrix','Record results on target Android Chrome, iPhone Safari and desktop browsers; include a lower-performance phone.'),
('TB11','Agree measurable performance gates','Record supported devices, asset-load budget and tracking FPS target before sign-off; example target: 24 FPS on agreed phones.'),
('TB12','Add rollout and failure controls','Track non-identifying start/failure/cart events; provide per-product enablement and a global kill switch; keep shopping usable.'),
], 'Try-on release gate: approved SKU assets, stable tracking on agreed devices, working fallback, correct camera shutdown and verified privacy behaviour. Optional snapshot/share needs separate consent and retention design before implementation.'),
('07','Payments, shipping and communication','Lead: payments developer + fulfilment owner','Verify the path from customer payment through delivery, returns and settlement.',[
('P01','Complete payment onboarding','Verify business account, bank settlement details and approved methods; keep sandbox and live credentials separate.'),
('P02','Verify payment end to end','Check signatures and captured/paid state; match amount, currency and order; never dispatch based only on a browser success page.'),
('P03','Test payment exceptions','Cover pending/failure, customer retries, abandoned pages, delayed notifications, duplicate events and reconciliation.'),
('P04','Test refunds and settlement','Complete full/partial refunds where offered; track result, fees and daily gateway/order/bank discrepancies.'),
('P05','Configure delivery coverage','Set serviceable PIN codes, charges, weight/dimension rules and honest dispatch/delivery messaging.'),
('P06','Connect shipments and tracking','Create/record shipment, label and tracking; process shipment events safely and display current customer status.'),
('P07','Prepare packing and pickup','Approve packaging/invoice process; define pickup-ready and collection verification without exposing customer details.'),
('P08','Handle delivery exceptions','Define failed delivery, damaged/lost shipment, return-to-origin and customer escalation responsibilities.'),
('P09','Configure COD if approved','Define verification, eligibility, failed-delivery costs and courier remittance reconciliation; otherwise keep COD disabled.'),
('P10','Configure transactional email','Authenticate sending domain; deliver order, dispatch, pickup, cancellation and refund notices; monitor failed delivery.'),
('P11','Configure support channels','Verify phone/email/WhatsApp links; publish staffed hours; assign owner and escalation for each issue type.'),
('P12','Separate marketing consent','Keep promotional opt-in separate from order messages; configure unsubscribe and WhatsApp automation only when approved.'),
], 'Completion evidence: one sandbox order reaches each supported fulfilment state; a controlled live purchase and refund are required again before launch.'),
('08','Security, policies and data protection','Lead: security/technical reviewer + business owner','Test controls through direct requests as well as the normal interface.',[
('S01','Secure privileged access','Enable MFA, individual staff accounts, least privilege and recovery controls for admin, hosting, domain and payment accounts.'),
('S02','Test object-level authorisation','Attempt cross-customer order/address access and restricted staff operations; deny access on the server.'),
('S03','Secure sessions and endpoints','Use appropriate secure cookie/session settings, expiry, CSRF protection where applicable and narrow CORS rules.'),
('S04','Validate inputs and uploads','Validate request schemas; parameterise queries; escape/sanitise content; restrict file size/type and storage permissions.'),
('S05','Prevent abuse','Rate-limit login/OTP, tracking, checkout and sensitive APIs; set attempt limits and monitor suspicious activity.'),
('S06','Protect secrets','Use managed server secrets; scan repository/builds; rotate leaked keys; never put private gateway or database keys in frontend.'),
('S07','Review dependencies and headers','Patch relevant vulnerabilities; remove unused SDKs; apply tested CSP and other security headers compatible with checkout/try-on.'),
('S08','Minimise and protect customer data','Limit collection/access, redact logs, encrypt transport and configure provider storage protections; document retention/deletion.'),
('S09','Publish approved policies','Complete seller/contact disclosures, terms, privacy, shipping, cancellation, returns, refunds and warranty; obtain business review.'),
('S10','Review tracking and consent','Inventory analytics/scripts; configure consent appropriately; exclude customer/payment/face data and camera session recording.'),
('S11','Prepare incident response','Name responders; document service pause, key rotation, investigation, recovery and notification decision process.'),
('S12','Verify recovery and restrictions','Restore a backup in isolation; check private storage/database access; record security test evidence and fix launch blockers.'),
], 'Policies must reflect actual operations and applicable requirements. HTTPS, a WAF or a payment provider does not replace application access control and business-logic testing.'),
('09','Hosting, deployment, SEO and monitoring','Lead: DevOps/full-stack developer + growth owner','Make releases repeatable, failures visible and operating costs accountable.',[
('H01','Configure domain and HTTPS','Set business-owned DNS, canonical www/non-www redirects, certificates, renewal and account recovery.'),
('H02','Separate environments','Isolate development, staging and production data/keys; protect staging access and prevent public search indexing.'),
('H03','Provision required services','Configure frontend/backend, database, image/3D storage, CDN and jobs; document integration owners.'),
('H04','Configure deployment pipeline','Run meaningful checks/builds; manage migrations; restrict production access; keep tested deployment rollback.'),
('H05','Configure backups','Define schedule/retention and recovery objectives; keep off-service recovery options where appropriate; test restore.'),
('H06','Set operational alerts','Monitor uptime, application errors, payment/webhook failures, stock discrepancies, email and background jobs.'),
('H07','Set cost and renewal controls','Track hosting, storage/3D bandwidth, SDK usage, gateway, shipping and email costs; set spend/quota alerts.'),
('H08','Optimise storefront delivery','Compress assets, configure cache invalidation, responsive images and code splitting; lazy-load try-on and its models.'),
('H09','Finish technical SEO','Set titles, descriptions, canonicals, sitemap, robots and accurate product structured data; remove staging restrictions at launch.'),
('H10','Configure discovery','Verify Search Console, social previews and consistent store information; test shared product links and direct routes.'),
('H11','Configure clean analytics','Track views, cart, checkout and verified purchases without duplicates; record try-on usage/failures without facial data.'),
('H12','Prepare handover documentation','Document architecture, environments, release/rollback, integrations, renewal register and secure credential handover.'),
], 'Completion evidence: reproducible staging/production deployment, visible alerts, restore/rollback records and a named maintainer. A successful build alone is not launch approval.'),
('10','Launch acceptance and ongoing ownership','Lead: QA + business owner + technical lead','Release only after core commerce and the approved try-on scope pass review.',[
('L01','Verify complete shopping journeys','Test mobile/desktop, keyboard access, product variants, guest checkout, delivery/pickup, notifications and secure tracking.'),
('L02','Verify money and stock edge cases','Test final-unit concurrency, browser price tampering, duplicate checkout/payment events, pending payments and reservation expiry.'),
('L03','Verify support and fulfilment','Have staff process a real workflow: pack, dispatch/pickup, delivery exception, cancellation, return, inspection and refund.'),
('L04','Verify 3D try-on release gate','Approve model-to-SKU accuracy, variant/cart continuity, face tracking, device matrix, privacy checks and performance evidence.'),
('L05','Verify try-on failure and exit','Deny camera access, lose tracking, block asset load and close the feature; confirm useful fallback and camera shutdown.'),
('L06','Verify security and recovery','Complete access-control tests, private-data checks, backup restore and deployment rollback; resolve release-blocking findings.'),
('L07','Remove prototype content','Replace sample products/prices and temporary contact details; confirm final imagery, availability, claims and policies.'),
('L08','Complete controlled live transaction','Place a live purchase, verify order/stock/notification/settlement records, then complete and reconcile a refund.'),
('L09','Train and hand over','Staff demonstrate catalogue/order/support tasks; confirm recovery access, guides and maintenance responsibilities.'),
('L10','Approve and monitor launch','Record business and technical sign-off; review payments, failed jobs, stock and try-on failures closely during initial launch.'),
('L11','Schedule maintenance','Assign daily order/reconciliation checks, routine stock/content reviews, dependency updates and periodic recovery/access reviews.'),
('L12','Record deferred scope explicitly','Track accounts, wishlists, reviews, loyalty and prescription services separately. 3D try-on is included; any deferral needs approval.'),
], 'Sign-off: Business __________________  Technical __________________  QA __________________  Date __________\nEvidence: attach test results and unresolved/deferred items to the release record.'),
]

body=ParagraphStyle('body',fontName='Helvetica',fontSize=9,leading=12,textColor=INK)
small=ParagraphStyle('small',fontName='Helvetica',fontSize=8.4,leading=11.5,textColor=MUTED)
def para(c,txt,x,y,w,style=body):
    p=Paragraph(txt,style); _,h=p.wrap(w,2000); p.drawOn(c,x,y-h); return h

c=canvas.Canvas(str(OUT),pagesize=(595.28,841.89))
c.setTitle('Daynera - Team Implementation and Launch Checklist')
c.setAuthor('Daynera / Marrow Tech')
expected=[]

audit_done=[
('D01','Uploaded baseline extracted; safe paths and 28-file inventory checked.'),
('D02','Previous main preserved on backup/daynera-before-upload-2026-12-03.'),
('D03','Dependency installation completed from supplied lockfile.'),
('D04','Current main and deployed-source TypeScript/Vite builds passed.'),
('D05','Catalogue search/category/shape filters and sort implementation located.'),
('D06','Wishlist, compare and home-trial shortlist code reviewed.'),
('D07','Lens/prescription and local cart/demo-confirmation code reviewed.'),
('D08','Procedural Three.js frame/head studio implementation reviewed.'),
('D09','Camera/photo, manual controls and snapshot implementation reviewed.'),
('D10','Optional native face-box detection identified; limitations recorded.'),
('D11','Account, OTP/OAuth and booking simulations identified as local only.'),
('D12','Store/catalogue edit points documented for the new source structure.'),
('D13','Preview notice and local demo checkout boundary remain in source.'),
('D14','README, frontend brief, map, setup, assets and validation rewritten.'),
('D15','CI updated to use the actual build script; obsolete test claims removed.'),
('D16','Launch checklist refreshed; partial UI is not marked launch-ready.'),
('D17','Film hero, poster fallback and playback/detail controls reviewed.'),
('D18','Deployed typography/card/dialog refinements reviewed separately.'),
('D19','Current main GitHub Actions build run 6 verified successful.'),
('D20','Vercel production READY and public root HTTP 200 verified.'),
('D21','Main/production source mismatch documented for release follow-up.')
]
partial={
'B02':'Broader eyewear UI and partial 3D prototype exist; approve actual launch range.',
'B03':'Vite/Three.js frontend exists; production commerce architecture unchosen.',
'B04':'GitHub/Vercel linkage confirmed; complete ownership/recovery register still pending.',
'B09':'Store fields supplied in source; owner approval and admin editing pending.',
'F01':'Monochrome film layout on main; deployed typography differs; visual approval pending.',
'F02':'Film hero/details/navigation source reviewed; full destinations and runtime acceptance pending.',
'F03':'Filter/search/sort code exists; runtime and results QA pending.',
'F04':'Catalogue/configurator exists; dedicated product routes and real assets pending.',
'F05':'Colour/tint controls exist; no stock service or sold-out enforcement.',
'F06':'Local bag exists; validated restore, merging and backend stock/pricing pending.',
'F08':'Local demo confirmation only; no verified payment or tracking.',
'F09':'Store/services sections exist; complete approved guides/policies pending.',
'F10':'Playback controls/reduced-motion code exists; tab keyboard patterns and readability need QA.',
'F11':'Camera fallback copy and empty catalogue exist; full recovery pending.',
'F12':'Film posters/fallback exist; provenance, runtime media QA and 3D splitting pending.',
'A01':'Eight illustrative model records; actual master catalogue unapproved.',
'A02':'Procedural SVG/3D exists; real photos and rights review pending.',
'A04':'Sample prices/dimensions exist; no stock quantities or inventory service.',
'A09':'Source configuration exists; no staff admin/content editor.',
'T01':'Custom Three.js prototype exists; production tracking/SDK decision pending.',
'T02':'Procedural preview exists; no measured real-frame proof of concept.',
'T03':'Shape rigs exist; no accurate SKU-specific 3D assets.',
'T04':'Manual offsets/PD scaling exist; measured anchor calibration pending.',
'T05':'Procedural materials exist; asset budgets and real-product approval pending.',
'T06':'Camera mode requests video only; controls exist; UX/device tests pending.',
'T07':'Optional FaceDetector position only; landmark pose/rotation unavailable.',
'T08':'Manual scale/tilt and transparency; calibrated fit/face occlusion pending.',
'T09':'Frame/colour/tint props connect to configurator; real SKU QA pending.',
'T10':'Camera fallback exists; explicit WebGL construction recovery missing.',
'T11':'Tracks/renderer cleanup exists; photo URLs lack revoke path; eager 3D remains.',
'T12':'Manual preview exists; replace exact-fit/AI implication and validate wording.',
'TB01':'Local model records exist; no asset/version/calibration publishing manifest.',
'TB05':'No application upload API found; network/vendor privacy audit pending.',
'TB06':'Camera/photo processing is local in source; network/log checks pending.',
'TB12':'No global try-on kill switch or production monitoring.',
'P07':'Local pickup/store copy only; no real packing/pickup workflow.',
'P11':'Contact links exist; approval and staffed support process pending.',
'S06':'Environment files ignored; secret handling/security scan still pending.',
'S08':'Profiles/prescriptions/bookings/cart persist locally; redesign before launch.',
'H01':'Vercel production HTTPS/HSTS root responds 200; custom domain/renewal register pending.',
'H04':'Main CI and Vercel builds pass; production eaf72d6 differs from main 3d3dbeb; reconcile.',
'H08':'JS about 886 kB / 239 kB gzip plus films; lazy 3D/device budgets pending.',
'H09':'Live HTTP response retains preview noindex; production SEO/routes remain pending.',
'H12':'Review/status/validation docs current; complete operations handover still pending.',
'L07':'Demo notice added; sample claims/content still need replacement.',
'L12':'Scope recorded; business approval for deferrals remains required.'
}
# Preserve the original 118 launch IDs. A partial prototype never earns a launch tick.
pages[0][4][1]=('B02','Confirm launch scope','Approve real launch categories from the broader eyewear prototype. Include 3D virtual try-on for approved SKUs and agree supported devices.')
pages[-1][4][-1]=('L12','Record deferred scope explicitly','Record which account, review, loyalty and prescription capabilities are production scope. 3D try-on is included; any deferral needs approval.')
md=['# Daynera team checklist - v3.0, 4 December 2026','','Reviewed main 3d3dbeb and production feature source eaf72d6. Source/hosting facts are version-specific. See REVIEW_2026-12-04.md.','','## Status rules','','Checked DEVELOPMENT evidence means the stated source/build/import fact was verified. It does not mean browser/device acceptance or production readiness. PARTIAL means code/config exists but the full launch task is incomplete. PENDING means unimplemented or no completion evidence. No launch task is checked from UI presence alone.','','## Verified development evidence','']
for tid,txt in audit_done:md.append(f'- [x] **{tid}** {txt}')
for num,title,lead,subtitle,tasks,note in pages:
    md+=['',f'## {num}. {title}', '', lead, '', 'Owner: ___ | Due: ___', '']
    for tid,heading,detail in tasks:
        status='PARTIAL' if tid in partial else 'PENDING'
        md.append(f'- [ ] **{tid} [{status}] {heading}.** {detail}')
        if tid in partial:md.append(f'  - Current evidence: {partial[tid]}')
    md+=['',note]
(ROOT/'docs/TEAM_CHECKLIST.md').write_text('\n'.join(md)+'\n')

def audit_header(title,sub):
    c.setFillColor(GREEN);c.rect(0,753,596,89,fill=1,stroke=0)
    c.setFillColor(white);c.setFont('Helvetica-Bold',19);c.drawString(36,791,title)
    c.setFont('Helvetica',9);c.drawString(36,770,sub)

audit_header('Daynera | current team checklist','Code + deployment review - 04 December 2026 - v3.0')
y=726
y-=para(c,'<b>Completed development evidence</b><br/>These checks confirm source/build/import facts only. They do not certify runtime behaviour, device compatibility, stock accuracy or live commerce.',36,y,523)+15
for tid,txt in audit_done:
    expected.append(tid)
    c.acroForm.checkbox(name=tid,tooltip=txt,x=37,y=y-12,size=11,borderWidth=.8,borderColor=GREEN,fillColor=white,textColor=GREEN,buttonStyle='check',checked=True,forceBorder=True)
    h=para(c,f'<b>{tid}</b>  {escape(txt)}',61,y,494)
    y-=max(22,h+7)
y-=10
para(c,'<b>How to read the remaining checklist</b><br/>PARTIAL = some source/config exists, but the full task is incomplete.<br/>PENDING = unimplemented or no completion evidence.<br/>Original 118 launch IDs are retained. Their boxes remain open until the full requirement is implemented and reviewed. Record owners, due dates and evidence in the team board.',36,y,523,small)
c.setFont('Helvetica',8);c.setFillColor(MUTED);c.drawString(36,25,'Daynera / source audit, not production sign-off');c.drawRightString(559,25,'1 / 13');c.showPage()

audit_header('What is built, what remains','Use this review to assign frontend, backend and 3D work accurately.')
y=725
for heading,txt in [
('Frontend progress','Monochrome film hero, posters/playback/detail controls and catalogue refresh are on main. Production adds newer typography/card/dialog refinements. Full product/policy routes, checkout and browser/device acceptance remain pending.'),
('Backend, identity and orders','No server/database/payment integration. OTP is generated/displayed in the client; password and Google/Apple screens simulate sign-in. Checkout creates a random local ID, not an order. Replace these before production.'),
('3D virtual try-on - PARTIAL','Three.js head/frame studio, camera/photo overlay, manual position/tilt/scale, tint and snapshots exist. Optional native FaceDetector adjusts face-box position. Stable cross-browser landmark tracking, head pose, measured SKU assets and validated fit are not complete.'),
('Personal data and retail operations','Profile, prescription, bookings and full cart objects persist in localStorage. Use fictitious data only. Real booking capacity, home-trial fulfilment, prescriptions, discounts and stock need secure backend workflows and shop approval.'),
('Hosting verified; release alignment pending','Vercel production is READY and public HTTPS root returns 200. It runs feature commit eaf72d6 while main is 3d3dbeb. Reconcile versions before another app release. Store data/claims remain unverified; store status uses visitor time.'),
('Build and validation limits','Current main CI and both source builds pass. Main/deployed JS is about 886 kB before gzip. Local deployed-source font warning reflects omitted binary assets. No current browser/WebGL/device acceptance is claimed: browser executable is unavailable.'),
('Immediate priorities','Align production source with main (H04); replace simulated identity/checkout/bookings; remove sensitive browser persistence (S08); complete calibrated face pose tracking (T07) and photo/WebGL cleanup (T10/T11). See REVIEW_2026-12-04.md.'),
]:
    h=para(c,f'<b>{heading}</b><br/>{escape(txt)}',36,y,523);y-=h+18
c.setFont('Helvetica',8);c.setFillColor(MUTED);c.drawString(36,25,'Detailed evidence: docs/CURRENT_STATUS.md and docs/VALIDATION.md');c.drawRightString(559,25,'2 / 13');c.showPage()

# Prefix statuses without inflating the task body or implying completion.
for num,title,lead,subtitle,tasks,note in pages:
    for j,(tid,heading,detail) in enumerate(tasks):
        tasks[j]=(tid,('PARTIAL | ' if tid in partial else 'PENDING | ')+heading,detail)

for idx,(num,title,lead,subtitle,tasks,note) in enumerate(pages):
    c.setFillColor(GREEN);c.rect(0,753,596,89,fill=1,stroke=0)
    c.setFillColor(HexColor('#BDE8D7'));c.setFont('Helvetica-Bold',9);c.drawString(36,814,'DAYNERA  /  TEAM IMPLEMENTATION CHECKLIST')
    c.setFillColor(white);c.setFont('Helvetica-Bold',17);c.drawString(36,785,f'{num}  {title}')
    c.setFillColor(MUTED);c.setFont('Helvetica',8.5);c.drawString(36,733,lead)
    c.setFont('Helvetica',8);c.drawRightString(559,733,'04 DEC 2026  |  v3.0 - CODE REVIEW')
    para(c,subtitle,36,715,523,small)
    c.setFont('Helvetica-Bold',8);c.setFillColor(INK);c.drawString(36,680,'OWNER');c.drawString(317,680,'DUE')
    for name,x,w in [('owner',77,222),('due',341,92)]:
        fname=f'{num}_{name}';expected.append(fname)
        c.acroForm.textfield(name=fname,x=x,y=673,width=w,height=19,borderStyle='underlined',borderWidth=.6,borderColor=LINE,fillColor=white,textColor=INK,fontSize=9,forceBorder=True)
    c.setFont('Helvetica',8);c.drawString(448,680,'Tick after review')
    y=652
    for tid,heading,detail in tasks:
        text=f'<b>{tid}  {escape(heading)}</b><br/>{escape(detail)}'
        p=Paragraph(text,body);_,h=p.wrap(494,1000)
        expected.append(tid)
        c.acroForm.checkbox(name=tid,tooltip=heading,x=37,y=y-12,size=11,borderWidth=.8,borderColor=GREEN,fillColor=white,textColor=GREEN,buttonStyle='check',checked=False,forceBorder=True)
        p.drawOn(c,61,y-h)
        row=max(h+10,43)
        c.setStrokeColor(LINE);c.setLineWidth(.35);c.line(61,y-row+5,559,y-row+5)
        y-=row
    nh=Paragraph(escape(note).replace('\n','<br/>'),small).wrap(499,1000)[1]
    box_top=min(y-8,118)
    assert box_top-nh-16>42,(num,y,nh)
    c.setFillColor(HexColor('#EFF5F1'));c.roundRect(36,box_top-nh-16,523,nh+16,5,fill=1,stroke=0)
    para(c,escape(note).replace('\n','<br/>'),48,box_top-8,499,small)
    c.setFillColor(MUTED);c.setFont('Helvetica',8);c.drawString(36,25,'DAYNERA  /  Working checklist - assign, implement, verify')
    c.drawRightString(559,25,f'{idx+3} / {len(pages)+3}')
    c.showPage()

# Reference and review record page.
c.setFillColor(GREEN);c.rect(0,753,596,89,fill=1,stroke=0)
c.setFillColor(white);c.setFont('Helvetica-Bold',19);c.drawString(36,789,'References and review record')
y=723
for title,txt,url in [
('Project basis','Reviewed GitHub main 3d3dbeb and deployed feature source eaf72d6 on 4 December 2026. Production READY/root HTTP 200 verified. Full findings: docs/REVIEW_2026-12-04.md. Original 118 launch IDs retained.',''),
('Face tracking','Google Face Landmarker: landmarks and facial transformation matrices can support attaching face effects. Tracking does not itself provide an accurate eyewear model or validated fit measurement.','https://developers.google.com/edge/mediapipe/solutions/vision/face_landmarker'),
('Camera access','MDN getUserMedia: camera access requires browser permission and a secure context. Verify iframe permissions if the feature is embedded.','https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia'),
('Payments','Razorpay Standard Checkout guidance: verify signatures and authoritative payment/order state; handle missed callbacks through server-side notifications or queries.','https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/'),
('API security','Use OWASP API Security guidance to review object-level authorisation, authentication, resource abuse and other API risks.','https://owasp.org/www-project-api-security/'),
('Commerce architecture','Shopify headless overview explains storefront/backend separation and its additional implementation and maintenance complexity.','https://shopify.dev/docs/storefronts/headless/overview'),
]:
    h=para(c,f'<b>{title}</b><br/>{escape(txt)}',36,y,523);y-=h+7
    if url:
        h=para(c,f'<link href="{url}" color="#174E45">{url}</link>',36,y,523,small);y-=h+18
    else:y-=13
y-=10
para(c,'<b>Review record</b><br/>Release/version: _____________________<br/>Task evidence / issue board: __________________________________________<br/>Open blockers: ____________________________________________________<br/>Approved exceptions and owners: ______________________________________',36,y,523)
c.setFillColor(MUTED);c.setFont('Helvetica',8);c.drawString(36,25,'Reference links retained from v2. Code/deployment review: 04 DEC 2026.')
c.drawRightString(559,25,f'{len(pages)+3} / {len(pages)+3}')
c.showPage();c.save()
reader=PdfReader(OUT);fields=reader.get_fields()
assert len(reader.pages)==13
assert set(fields)==set(expected),(len(fields),len(expected))
assert all(fields[k].get('/V')=='/Off' for k in expected if not k.startswith('D') and '_' not in k)
assert all(fields[k].get('/V')=='/Yes' for k in expected if k.startswith('D'))
assert all(len(p.extract_text())>800 for p in reader.pages)
doc=fitz.open(OUT)
for i in range(len(doc)):
    doc[i].get_pixmap(matrix=fitz.Matrix(1,1)).save(ROOT/f'tmp/pdfs/page-{i+1:02d}.png')
from PIL import Image,ImageOps,ImageDraw
thumbs=[]
for i in range(len(doc)):
    im=Image.open(ROOT/f'tmp/pdfs/page-{i+1:02d}.png').convert('RGB');im.thumbnail((298,421));thumbs.append(im)
sheet=Image.new('RGB',(298*4,445*4),'#cdd4d1')
draw=ImageDraw.Draw(sheet)
for i,im in enumerate(thumbs):
    x=(i%4)*298;y=(i//4)*445;sheet.paste(im,(x,y));draw.text((x+8,y+423),f'Page {i+1}',fill='black')
sheet.save(ROOT/'tmp/pdfs/contact-sheet.png')
print(f'Validated: {len(reader.pages)} pages, {len(expected)-20} task/evidence checkboxes, 20 owner/due fields; {OUT.stat().st_size} bytes')
print(str(OUT))

