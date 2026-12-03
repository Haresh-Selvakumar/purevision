# Store and product setup

## Current source edit points

| Change | File |
| --- | --- |
| Address, call, WhatsApp, Maps, hours | `src/data/storeInfo.ts` |
| Brand mark, ticker, header/footer copy | `src/App.tsx` (not fully centralised yet) |
| Store story and service claims | `src/components/StoreStory.tsx`, `src/components/DigitalServicesHub.tsx` |
| Model records, prices, colourways, dimensions, lens packages | `src/data/catalog.ts` |
| Colours and layout | `src/styles/tokens.css`, `src/styles/app.css` |
| Procedural frame/head geometry | `src/three/glassesBuilder.ts`, `src/three/headModel.ts` |

The old `src/config/brand.ts` no longer exists. The uploaded address, telephone and hours have been retained as supplied, not independently verified. Update linked `tel:`, WhatsApp and Google Maps destinations together and obtain owner approval. Brand/ticker text is duplicated in App.tsx and needs centralising if full admin editing is required.

Opening status currently follows the visitor's local clock. Before launch calculate store hours using `Asia/Kolkata`, account for holidays and test visitors in other timezones.

Catalogue prices currently use rupee-valued `priceInr` numbers. Do not describe them as integer-paise accounting. Implement trusted integer-paise totals when integrating commerce. No stock quantity/reservation system exists in these records.

Before launch replace sample ratings/review counts, verify lens/material/protection claims and prices, supply actual variant photos/3D assets and approve every home visit/trial/Gold/exchange offer. Add an admin settings interface for staff editing instead of source changes.
