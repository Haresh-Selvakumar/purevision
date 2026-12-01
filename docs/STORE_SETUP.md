# Update Pure Vision’s details

Edit **`src/config/brand.ts`**. This is the single source for shop information; you do not need to edit the store page or footer.

| Field under `brand.store` | What to insert | Where it appears |
| --- | --- | --- |
| `name` | Actual shop name | Store card, contact links and support |
| `address` | Complete street address, locality, city, state and PIN | Store card and location panel |
| `city` | Actual city | Location panel heading |
| `postcode` | Actual PIN | Reserved for later store-search integration |
| `mapsUrl` | Verified HTTPS Google Maps URL | Activates Get directions and Open Google Maps |
| `phone` | Actual number with country code | Activates click-to-call |
| `whatsapp` | Country code plus number, digits only | Activates WhatsApp chat |
| `email` | Actual support email | Activates email contact |
| `hours` | Actual days and opening/closing times | Opening hours |
| `services` | Array of services actually offered | Store services section |

Keep unknown fields as empty strings and services as `[]`. Missing values display honest pending states; the site does not invent a location or activate empty contact links.

After editing, run `npm test` and `npm run build`, then open `#/stores` in the preview. Check each call, WhatsApp, email and map destination yourself before launch. Commit the configuration change on a branch and open a pull request.

The location panel is a schematic placeholder, not a map of a real place. A configured map link opens Google Maps; no paid Maps API or geolocation permission is needed. An embedded interactive map, multiple locations, nearest-store search and appointment booking would be separate integrations.

## Other common updates

- **Brand name and attribution:** `src/config/brand.ts`.
- **Sample variants, prices, colour, fit, stock and collections:** `src/data/products.ts`. Prices are integer paise.
- **Homepage campaign copy and section order:** `src/pages/Home.tsx`.
- **Hero photograph:** replace `public/images/campaign-summer.webp` with an approved campaign image and update its alt text/dimensions in `Home.tsx`.
- **Legal and service content:** `src/pages/Info.tsx`; replace pending content only after shop approval.
- **Detailed navigation and readiness:** `docs/SITE_MAP.md`.

The campaign photo is mood imagery, not a representation of catalogue stock. Replace frame illustrations with photographs of the matching actual variants before launch.
