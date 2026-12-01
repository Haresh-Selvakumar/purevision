# Daynera navigation and feature map

Updated 1 December 2026. This document maps the complete Daynera prototype, plus the larger Lenskart-inspired feature roadmap. It covers Lenskart’s publicly observable homepage, sunglasses catalogue, a product page, store finder, guides and footer. It is not a claim to have audited every logged-in, app-only or regional Lenskart flow.

## Design direction

The user’s MATARÓ reference informs the compact header, centred wordmark, edge-to-edge campaign, lower-left headline and close transition into product categories. Daynera adds vivid sky blue, cherry/coral, lavender and fresh green. No Lenskart logo, product photography, brand names, testimonials or commercial promises are reused.

Desktop: 8px outer inset, 29px information strip, 72px sticky navigation, a large full-width hero, 32px between hero and collections, 48px content gutters, 44–64px section spacing. Mobile: full-bleed edges, 64px navigation, 20–24px gutters and a readable image-overlay hero. Movement includes a single hero entrance, scroll reveals, hover feedback, tint crossfades and dialog/drawer entrances; reduced motion follows device preferences.

## Header and menu

| Entry | Destination or action | Behaviour |
| --- | --- | --- |
| Wordmark | `#/` | Return home |
| Shop | Expand the shop menu | Keyboard-operable button; Escape closes |
| Shop → Start here | All sunglasses, New in, Saved frames, Fit guide | Real catalogue/guidance routes |
| Shop → Shape | Square, Round, Aviator, Cat-eye | Opens the appropriate catalogue filter |
| Shop → Collection | Everyday, Colour Club, Signature | Opens collection filter |
| Shop → Lens tints | `#/lens-guide` | Interactive illustrative comparison |
| Collections | `#/collections` | All three collection edits |
| Our story | `#/story` | Daynera and Pure Vision introduction |
| Stores / Meet us in store | `#/stores` | Shop address, hours, services and contacts |
| Search icon | Search dialog | Live matching by name, shape, colour or collection; zero-results state |
| Account icon | `#/account` | Explains that sign-in is not connected |
| Heart icon | `#/wishlist` | Saved browser-local variants |
| Bag icon | Demo bag drawer | Count, quantities, remove, subtotal, checkout |
| Mobile menu | Native modal navigation | Same shopping, guide and support destinations; focus containment and Escape close |

## Homepage order

| Order | Section | Action |
| --- | --- | --- |
| 1 | Full-width colour campaign | Find your pair → catalogue; Explore the edit → collections |
| 2 | Three compact collection tiles | Everyday / Colour Club / Signature filters |
| 3 | Opening product edit | Product pages, colour variants, wishlist |
| 4 | Coral Colour Club campaign | Collection-filtered catalogue |
| 5 | Four shapes | Shape-filtered catalogue and fit guide |
| 6 | Fit, tint and care guidance | Dedicated guide pages |
| 7 | Pure Vision store introduction | Store location/details page |
| 8 | Four-column footer | Shopping, guides, help, company and policy pages |

## Route inventory

Routes use hashes so refresh/direct links work on static hosts. Query values are URL encoded. Production SEO routes would need a later router/hosting decision.

| Route | Page | Current implementation |
| --- | --- | --- |
| `#/` | Home | Campaigns, product edit, shape and store discovery |
| `#/shop` | Sunglasses | Eight sample colour variants |
| `#/shop?q=...` | Search results | Editable text search and no-results recovery |
| `#/shop?shape=Round` | Shape landing | Preselected shape filter |
| `#/shop?collection=Colour%20Club` | Collection landing | Preselected collection filter |
| `#/shop?sort=newest` | New in | Deterministic sample release dates |
| `#/collections` | Collection directory | All collection edits and product links |
| `#/product/:variant-id` | Product detail | Variant identity, illustrative gallery/detail view, sample price/fit/stock, wishlist and demo-bag action |
| `#/wishlist` | Saved frames | Browser-local favourites with removal via heart |
| Bag icon | Bag drawer | Variant merging, stock caps, quantity/removal and integer-paise subtotal |
| `#/checkout` | Demo checkout | Delivery/pickup modes, native input validation, summary, local confirmation; no submission/payment |
| `#/stores` | Visit Pure Vision | Configurable address, hours, phone, email, WhatsApp, directions and services |
| `#/visit` | Store alias | Same store page |
| `#/fit-guide` | Frame size guide | Frame/lens/bridge/temple explanation and illustration |
| `#/lens-guide` | Lens guide | Natural/smoke/amber appearance comparison and evidence boundaries |
| `#/buying-guide` | Buying guide | Shape, fit, specification and shop-confirmation steps |
| `#/care-guide` | Frame care | General non-medical care guidance |
| `#/story` | Our story | Accurate concept and shop introduction |
| `#/help` | FAQs | Preview status, buying, sizing, data and services |
| `#/contact` | Contact/support | Links to the configurable store contact details |
| `#/delivery` | Delivery/returns/warranty | Pending-policy status, without fabricated terms |
| `#/privacy` | Preview data information | Local bag/wishlist behaviour and pending launch notice |
| `#/terms` | Terms status | Preview boundary and pending shop-approved terms |
| `#/accessibility` | Accessibility | Current features and ongoing verification status |
| `#/account` | Account status | Honest disconnected state; wishlist link |
| `#/track-order` | Tracking status | Honest disconnected state; no fake shipment |
| Any unknown route | Not found | Recovery link to home |

## Lenskart-inspired coverage and readiness

Observed patterns are translated to Daynera’s confirmed sunglasses scope. A page marked “pending” is an intentional status page, not a working backend feature.

| Reference area | Daynera adaptation | Status / dependency |
| --- | --- | --- |
| Campaign-led homepage | Full-width colour campaign and collection edits | Built |
| Eyewear category navigation | Sunglasses, collections and shapes | Built; prescription eyewear, contact lenses and special powers need actual inventory/services |
| Men, women and kids discovery | Future audience categories | Not invented for the sample catalogue; confirm range first |
| Shape browsing | Square, round, aviator, cat-eye | Built; add other shapes when stock exists |
| Materials and brand discovery | Buying guide and collection directory | Material/brand filters require verified catalogue data |
| Catalogue search/filter/sort | Name/colour/shape search, collection/fit/price/stock filters, sorting | Built |
| Product gallery and variants | Frame illustration, detail view and colour variant routes | Built as a demo; stock gallery photography pending |
| Product measurements and lens details | Specification table with pending fields | Exact measurements and substantiated lens claims pending |
| PIN/serviceability check | PIN-format check with explicit non-serviceability result | Real serviceability requires shipping/backend integration |
| Wishlist | Browser-local saved variants | Built |
| Bag and checkout | Stock-aware demo bag and local confirmation | Built demo; payments, orders, tax and delivery calculation pending |
| Customer account / order history | Account status page | Secure authentication and order backend pending |
| Tracking / returns / refunds | Tracking and policy-status pages | OMS, courier and approved policies pending |
| Virtual try-on | Roadmap only | Camera consent, frame geometry, vendor and accuracy evaluation needed |
| Store finder/details | One configurable Pure Vision store with address/hours/contact/map links | Page built; actual details to be entered by user |
| Nearest-store/current-location search | Roadmap only | Multiple verified branches and explicit location consent when relevant |
| Appointments / home trials / eye tests / repair / pickup | Services can be configured after confirmation | No bookings or service promises; requires shop approval and operational system |
| Reviews and ratings | Omitted from preview | Genuine review source and moderation needed |
| Promotions, memberships, coupons, referral or EMI | Roadmap only | Actual offers, economics and provider approvals needed |
| FAQ, buying and size guidance | Dedicated guidance pages | Built |
| Contact and grievance support | Contact page and configurable shop channels | Real business/support and grievance details pending |
| Legal and privacy destinations | Clearly pending launch-policy pages | Approved content and final business identity pending |
| International sites, apps, careers, corporate/partner links | Outside current single-shop scope | Add only if those operations actually exist |
| Cookie preferences / analytics | No analytics or marketing cookies installed | Add consent/preferences only if later processing needs them |

## Customer journeys

| Intent | Path |
| --- | --- |
| Discover a frame | Home → collection or shape → catalogue → variant detail |
| Compare choices | Search/filter → save variants → wishlist → product |
| Try the shopping flow | Product → demo bag → quantity/removal → demo checkout → local confirmation |
| Find sizing help | Menu/footer/product → fit guide → catalogue |
| Understand tints | Shop menu/footer → lens guide → tint controls |
| Visit the shop | Header/home/footer → store details → verified map/call/WhatsApp when configured |
| Ask for help | Footer/mobile menu → FAQ/contact → store channels once added |

## Store location fields

`src/config/brand.ts` owns `store.name`, `address`, `city`, `postcode`, `mapsUrl`, `phone`, `whatsapp`, `email`, `hours` and `services`. See `STORE_SETUP.md` for the insertion table. Missing details produce pending states. No Lenskart address, phone, rating, service promise or shop count is used as Pure Vision data. The on-page location panel is schematic; a verified link opens Google Maps.

## Launch dependencies

Actual catalogue and imagery; verified lens specifications; confirmed shop information and services; approved delivery/returns/warranty/legal terms; real inventory; payment provider; order management; serviceability; transactional notifications; secure backend; production hosting and SEO routes. Prescription, contact-lens, eye-test and virtual-try-on offerings need their own scope and operational approval.

## References checked

- Lenskart homepage/navigation/home modules/footer: https://www.lenskart.com/
- Sunglasses catalogue: https://www.lenskart.com/sunglasses.html
- Representative sunglasses detail: https://www.lenskart.com/vincent-chase-vc-s14459-c2-sunglasses.html
- Store finder and store cards: https://www.lenskart.com/stores
- FAQ: https://www.lenskart.com/gfaq
- Buying guide: https://www.lenskart.com/buying-guide
- Frame size guide: https://www.lenskart.com/frame-size-guide
- Spacing/composition reference: user-supplied `image.webp` (MATARÓ screenshot).

Reference research informs structure and feature planning. Daynera uses its own copy, artwork, branding and truthful service availability.
