# Sunglasses frontend prototype — working name Daynera

## Scope and source
Based on the 17-page Pure Vision Sunglasses Launch Proposal supplied on 1 December 2026. Daynera is provisional. This is a frontend design prototype for an Indian sunglasses storefront, supported by Pure Vision's physical shop. Do not publish it as a live store or accept orders.

PDF mapping: page 1 = sunlit product photography and deep green; page 7 = illustrative tint comparison; page 8 = large hero/product focus; page 9 = cart drawer; page 10 = checkout composition; page 11 = consistent catalogue grid. Pages 2–6 inform catalogue, fit, evidence and support content. Pages 12–17 are internal business planning and must not appear on the public storefront.

## Visual direction
Warm editorial product photography, quiet typography, clean shopping controls. Translate the jewellery references into sunglasses, not a jewellery store copy. Avoid their tiny text, crowded bottom selector and desktop-only composition. Use purposeful, polished animation: staggered hero entrances, scroll reveals, image hover feedback, tint transitions and animated dialogs/drawers. Motion for React is permitted following the user’s updated direction. Respect reduced motion and normal scrolling; avoid autoplay sliders and video backgrounds.

Suggested CSS tokens: background #F6F3EC; surface #FFFFFF; text #1D2420; primary #214B3B; accent #B38B5A; border #DDD9D0. Accent is decorative, not small text. Use one system sans-serif family initially; wordmark can use wider letter spacing. Body >=16px; visible focus styles; verify text contrast. Content maximum width 1280px; horizontal gutters mobile 16px, tablet 24px, laptop 40px. Use an 8px spacing rhythm. Avoid fixed-height text containers.

## Naming and content
One src/config/brand.ts owns name, support attribution, contact details and shop address. Use name='Daynera', provisional=true and attribution='By Pure Vision'. The legal relationship and final trading name remain unconfirmed. Keep placeholder status in the prototype notice/documentation; avoid putting development language into marketing headlines. No permanent logo design yet. Never invent testimonials, star ratings, sales counts, UV protection, polarization, certifications, delivery promises, return terms or a shop address. Missing business facts are visibly marked in the prototype and must be confirmed before launch.

## Homepage order
1. Small prototype notice: 'Design preview · Sample products and prices'. Sticky header: wordmark, Shop, Lens guide, Visit Pure Vision, bag count. Mobile: menu, wordmark, bag; drawer menu duplicates destinations.
2. Single hero: 'Made for your everyday light.' One strong sunglasses photograph. Primary 'Explore sunglasses'; secondary 'Find your fit'. Desktop image/text split 60/40; mobile image first, then readable text and buttons. No carousel or full-screen scroll lock.
3. Opening collection: Everyday, Polarized, Signature. Three image-led links on desktop, stacked compact tiles on mobile. Polarized is a proposed category; do not assign sample products a verified claim. Hide the category from live use until evidence exists.
4. Featured frames: four cards, with model, price, colour swatches and fit. Four desktop columns; two mobile columns; one column if an accessibility/font-size setting requires it. No 'bestseller' claims. View product is the default card action.
5. Tint comparison: same landscape in unfiltered/smoke-grey/amber-brown states. Three panels desktop; labelled tabs mobile. Always show 'Simulated tint preview. Actual lens appearance may vary. This does not demonstrate UV protection or polarization.' Tint controls affect this illustration only and never imply a purchase selection.
6. Fit guidance: narrow/regular/wide explanation and frame/lens/bridge/temple measurement illustration. Link to complete guide. No unverified universal millimetre cutoffs; product fit labels are sample data.
7. Pure Vision support: shop support, try-on/pickup as proposed services. Render missing shop details as pending. WhatsApp/map links activate only when configured. No fabricated destination.
8. Footer: shop, fit/lens information, contact and policy destinations. Policies are pending confirmation, not generated legal promises. No newsletter form unless it actually stores consent and submissions in a later phase.

## Routes and behaviour (staged)
Stage 1: homepage, mobile navigation, homepage collection/filter selection, tint tabs, accessible fit-guide dialog, sample product quick-view, functional bag drawer. Do not add dead buttons to imitate future pages. Header Shop and collection tiles reveal/filter an in-page sample collection. Footer pending policies open a short 'Policy details awaiting shop confirmation' dialog. Shop details remain informational until supplied.
Stage 2: /shop catalogue; /product/:slug; /fit-guide; /visit; /checkout demo; support/policy pages as approved. Replace temporary homepage quick-view with product routes. Configure route fallback for direct links when eventually hosting.

Catalogue: default eight demo variants across three shapes; represent each colour variant consistently. Filters shape, fit, price and verified lens type; sort price/newest with deterministic sample dates. Mobile filters in a labelled drawer with Apply/Clear and result count. Include a no-results state.
Product: gallery of front/side/temple/on-face images when available; exact variant, price, measurements, availability, included items and evidence-qualified lens information. Desktop two columns; mobile gallery before details, optional sticky purchase bar that does not cover content. Disable add when unavailable. Variant changes update images, price and stock.
Bag: item identity includes SKU/variant, quantity and unit price; merge identical variants only; enforce stock; quantity/remove recalculate subtotal. Handle empty bag. Right drawer desktop, full-width mobile sheet. Label totals as demo prices. Shipping stays 'Calculated at checkout' until known. Use integer paise for arithmetic; format INR with Intl.NumberFormat('en-IN'). Persist only bag item identifiers/quantities in localStorage, validated against catalogue on load. Never persist checkout personal information.
Demo checkout: delivery or pickup selector; contact/address validation; order summary on both sizes; no real PIN-code serviceability claim. Do not pretend a six-digit format check means delivery is available. Taxes, shipping, discounts and policies remain pending until configured. Button 'Complete demo order' clearly creates a local demo confirmation; no payment provider, live order, email or API request.

## Technical implementation
React + TypeScript + Vite; ordinary CSS with tokens; React state/context; add a router only in Stage 2. No backend, database, authentication, payment SDK or AI SDK. Motion for React is approved for animation; use CSS for simple transitions. The Gemini API key belongs to the developer's OpenCode provider connection, never to frontend source, .env VITE_* variables, browser bundles or Git.

Suggested files: src/config/brand.ts; src/data/products.ts; src/components/Header.tsx, Hero.tsx, ProductCard.tsx, TintComparison.tsx, FitGuide.tsx, StoreSupport.tsx, CartDrawer.tsx; src/context/CartContext.tsx; src/styles/tokens.css, global.css; add pages in Stage 2.

Use local licensed assets in public/images. Sample generated campaign imagery may set mood; product photos must match actual stock before launch. Missing assets get a graceful neutral placeholder, never unrelated external photos. Set image dimensions; responsive sizes; lazy-load below fold; meaningful alt text; keep hero eager. Aim for hero <=350KB and cards <=120KB as initial budgets, adjusting for visible quality. Use CSS rather than generating separate tinted landscape files.

## Responsive/accessibility acceptance
Review 360, 390, 768, 1366 and 1440px widths, plus 200% zoom. No horizontal overflow, clipped controls, distorted product images or overlapping sticky elements. Navigation and all dialogs work by keyboard. Drawers/dialogs have labelled close controls, Escape close, focus trap, focus restoration and background scroll locking. Touch controls target >=44px. Respect prefers-reduced-motion. Swatches have names and selected-state text, not colour alone. Changes to bag count and filter results are announced accessibly. Preview delivery fields on a narrow viewport with the keyboard open.

## Token-efficient working process
Keep this brief as the single design contract. Attach only the hero reference, tint reference and catalogue/cart reference when the model supports images; do not resend the full proposal in every prompt. Use a low-cost tool-capable model available in the account; escalate only after a specific unresolved implementation failure. Limit responses to files changed, checks run and blockers. Do not print full files or generate repeated plans. Inspect only relevant source files; exclude build output, dependencies and lockfiles from casual reading, but allow reading them for dependency failures. One bounded task per prompt. Run npm run build after a coherent stage; repeat after relevant changes. Review one desktop and one mobile screenshot before requesting layout revisions. Git commit working stages for rollback.

## Initial OpenCode prompt
Read Daynera_Frontend_Brief.md once. Implement Stage 1 only in this existing Vite React TypeScript project. Keep Daynera configurable and provisional. Follow the visual tokens, homepage section order, responsive behaviour and asset rules. Use local demo product data with visibly sample prices and no unsupported lens claims. Implement working mobile navigation, in-page collection filtering, tint tabs, fit/product dialogs and bag quantity/removal/subtotal/persistence. Use semantic HTML, accessible focus handling and plain CSS. Do not add backend, auth, payments, AI calls, 3D, autoplay or extra packages without a concrete need. No unrelated rewrites. Run npm run build. Check the listed viewport widths if browser tooling is available; otherwise report visual QA as pending. Reply with changed files, check results and blockers only.

## Revision prompt
Change only [component/section] to fix [specific observed problem] at [viewport]. Desired result: [measurable behaviour]. Keep the rest of the approved design unchanged. Read only necessary files, apply the smallest coherent edit and run the relevant check. Reply briefly.

## Stage 2 prompt
Read the brief and current components. Add the Stage 2 routes, reusing the approved design and product/bag data. Implement filters, product variants and demo checkout as specified. No real payments or external order submission. Preserve Stage 1 functionality. Run build and check the shopping flow, empty bag, sold-out variant, invalid form and narrow viewport. Report checks and blockers without printing source.

## Local setup (Windows PowerShell; run commands separately)
node --version
npm --version
npm create vite@latest daynera-preview -- --template react-ts
cd daynera-preview
npm install
npm run dev

Keep the Vite process in one terminal; open the displayed localhost URL. In another terminal, enter this project folder and run opencode. Use /connect to choose the Google/Gemini Developer API provider and enter the AI Studio key; do not choose Vertex or Antigravity for this workflow. Use /models to choose a model actually available to the connected account. Place this brief in the project root before issuing the initial prompt. If the installed OpenCode version uses different labels, follow its provider menu rather than copying a guessed model ID.

## Official references checked 1 December 2026
https://opencode.ai/docs/providers/
https://vite.dev/guide/
https://aistudio.google.com/docs/api-key
https://aistudio.google.com/docs/google-ai-plans
https://ai.google.dev/gemini-api/docs/pricing

API usage in an external tool has its own quotas/billing; do not assume Gemini app subscriptions automatically cover it. Check AI Studio's project tier, eligible credits, model pricing and usage/spend controls before paid work. A small task may still consume substantial input through agent tool results and repeated context. No fixed token or rupee estimate is guaranteed for this build.

## First feature branch scope
The initial homepage foundation includes hero entrances, shape collections and filters, frame quick-view, tint illustration, fit guide, mobile navigation and pending-policy dialogs. Product artwork is illustrative. Bag functionality and remaining Stage 1 acceptance work are follow-up tasks; do not treat this foundation as the complete Stage 1. No public deployment or live commerce is included.
