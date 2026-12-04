# Current navigation and feature map

Updated 4 December 2026 for the uploaded single-page implementation. The previous `#/shop`, `#/product/...`, `#/stores` and policy routes were removed with the old frontend; do not link to them as current pages.

| Destination | Implementation | Boundary |
| --- | --- | --- |
| `#top` | CampaignHero / two editorial film looks | Film posters, playback and frame/fit/finish controls; newer deployed refinement differs from main |
| `#collection` | CatalogSection | Search, category/shape filters, price/lightest sorting, colours |
| `#try-on-studio` | VirtualTryOnStudio | Studio, camera/photo overlays; optional native face-box position detection |
| `#digital-services` | DigitalServicesHub | Booking, self-selected face finder, trial shortlist, Gold/exchange demonstrations |
| `#atelier-story` | StoreStory | Brand/store content requires confirmation |
| `#visit-store` | StoreStory location block | Configured tel/WhatsApp/Maps links |
| Header account | AuthPortalModal | Browser-only identity/profile demonstrations |
| Header bag | CartDrawerDialog | Local pricing and demo checkout |
| Configure lenses | PrescriptionModal | Lens/tint and prescription form; no lab submission |
| Compare selected | CompareModal | Compare up to three model records |
| Header heart | Scroll to catalogue | Does not open a dedicated wishlist page; favourites are local state |
| Appointments icon | Scroll to services | Not a remote appointment system |

## Required expansion

Add address/delivery checkout, secure order tracking, real product detail/SEO URLs, approved policy/help pages and backend account journeys as separate implementation tasks. A host rewrite to index.html does not itself implement these routes. Confirm business approval before enabling prescription ordering, home visits, home trials, membership or exchange offers.

