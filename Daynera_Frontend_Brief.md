# Daynera frontend brief — current design contract

Updated 1 December 2026 following the user’s new visual direction. This replaces the earlier quiet beige, split-hero direction and the earlier homepage-only scope.

## Objective

A colourful sunglasses storefront prototype for Daynera, the provisional brand by Pure Vision. Use the user’s MATARÓ screenshot for spacing/composition and the current Lenskart website for navigation, catalogue, guidance and store-discovery patterns. Do not replicate Lenskart’s branding, photos, copy, statistics or service promises.

## Visual direction

Compact sticky navigation with a central wordmark; full-width colour campaign photograph and lower-left overlay copy; closely spaced collection tiles; white shopping surfaces; cobalt, coral, lavender and fresh green accents. Desktop outer inset 8px, 72px navigation, 48px content gutters and 44–64px section spacing. Mobile edges are full bleed, navigation 64px and gutters 20–24px. Photography is campaign mood imagery, not catalogue stock.

Use Motion for the hero, scroll entrances and interaction feedback, CSS for simple transitions. Respect reduced motion and normal scrolling. No scroll locking beyond open dialogs, autoplay carousels or unnecessary 3D.

## Scope implemented

Home; shop search/filter/sort; collection directory; product variant pages; wishlist; persistent stock-aware demo bag; demo checkout; store details; fit, tint, buying and care guides; story; FAQ/contact; legal/policy-status pages; honest account/tracking status pages. The complete route/navigation and Lenskart-inspired coverage map is `docs/SITE_MAP.md`.

All page links have destinations. Unconnected backend services must be described accurately rather than imitated. Eyeglasses, contact lenses, special powers, home eye tests, virtual try-on, reviews, memberships and appointment services require separately confirmed inventory, evidence or integrations. No fictional locations, services or testimonials.

## Business information

`src/config/brand.ts` is the single edit point for the name, attribution and store information. The user explicitly requested blank values that they can insert later. Keep unknown details empty; render pending states. Enable call/email/WhatsApp/directions only for valid configured destinations. Add only services confirmed by the shop. Instructions are in `docs/STORE_SETUP.md`.

Never invent UV protection, polarization, certifications, exact dimensions, sales counts, shipping times, free shipping, return periods, warranty terms or a legal relationship. All current products, prices, stock and fit labels are visibly sample data. Replace illustrations with the actual variant’s photography before launch.

## Technical contract

React, TypeScript, Vite and Motion. No backend, payment provider, authentication, analytics or AI SDK. Hash routing supports direct links/refresh on a static host. A production launch needs a later routing/hosting/backend decision. Keep source in the private GitHub repository; use feature branches and pull requests. No public deployment or live commerce in this task.

Bag identity is SKU/variant; merge identical variants, cap at demo stock, remove zero quantities, calculate in integer paise and format INR. Restore browser storage defensively against stale/invalid data. Persist only bag IDs/quantities and wishlist IDs; never persist or submit checkout personal information. Form fields use native validation; PIN validation is not serviceability. Demo completion must state that no real order/payment/reservation was made.

Use labelled controls, visible focus, native dialog focus containment/Escape/focus restoration, background scroll locking only while a modal is open, route focus management and status announcements. Preserve normal scrolling. Check desktop, narrow layouts, 200% zoom and key user flows. Run cart unit tests and the production build; document visual verification limits.

## Assets and maintenance

Local assets in `public/images`; provenance and launch-use limitations in `docs/ASSETS.md`. No external image requests during browsing. Change brand/store information in config, variants in `src/data/products.ts`, campaigns in `src/pages/Home.tsx` and approved content in the relevant pages. Never commit keys, `.env` secrets, dependencies or build output.

## Latest user preference
Product images are placeholders and will be replaced later. Do not spend further time polishing them; prioritise layout, navigation, store configuration and the working frontend flows.
