# Uniform website

## Theme and background

Put the source photo at `public/img/bg.jpg`, then run `npm run theme`. The script writes the contrast-checked palette to `app/theme.generated.css` and creates the blurred desktop and mobile WebP backgrounds. If the photo is absent, it writes the fallback palette and removes generated blur files. A build does not depend on the source photo.

## Shared data

- `data/site.ts` contains the brand, contact details, social links and navigation labels.
- `data/process.ts` contains the six process steps and image paths.
- `data/logos.ts` contains the school logo names and file paths.
- `data/about.ts`, `data/contact.ts` and `data/categories.ts` contain page copy and category labels.
- `data/catalog.ts` is the shared source for categories, piece descriptions, prices, cloth details and image paths. Prices and cloth details are placeholders until verified.
- `data/pricing.ts` derives estimator piece prices from the catalog and contains bulk tiers, fabric multipliers and optional charges.

Add process images at `public/img/process/step-1.webp` through `step-6.webp`. Add school marks under `public/logos/`. Missing images use placeholders; missing logos use text marks.

Piece images use `public/pieces/{category}-{gender}-{slug}.webp`. Missing women's college and hospital images fall back to the matching men's image; if neither image exists, the page displays a neutral garment placeholder.

### Adding or updating a uniform piece

Edit `data/catalog.ts` and add a `makePiece(...)` entry to the relevant category and gender. The entry supplies the slug, display name, Rs price and short description; cloth details and the image path are created alongside it. To change a price, update that entry's `price` argument. The 100-piece `bulkPrice` is calculated as 9% off, rounded to the nearest Rs 10, and estimator prices are derived from the same catalog.

### Adjusting the category scene

Scene positions are in the `layouts` map in `app/components/CategoryScene.tsx`, with assembled and exploded percentage positions per category, gender and piece. Temporarily set `DEBUG_LAYOUT` to `true`, run the dev server, click/focus a piece and use the arrow keys to move it (hold Shift for 1% steps), `+`/`-` to resize it, and `P` to print the updated layout to the console. Set the constant back to `false` after copying the values.

The Home page includes the assembled-uniform hero, partner marquee, category rows, process overview and bulk cost estimator. Categories have a shareable gender toggle, an animated exploded scene, and individual uniform detail pages.

## Enquiries

The Contact form posts to `/api/enquiry`. Without `RESEND_API_KEY` and `ENQUIRY_TO`, enquiries are validated and logged by the server. Set both variables to send through Resend. `ENQUIRY_FROM` is optional and defaults to Resend's onboarding sender. The endpoint uses a honeypot and a basic in-memory per-IP rate limit.

The map uses `mapEmbedUrl` from `data/site.ts`. Replace the placeholder with a Google Maps embed URL to show the map.
