# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Serena

At the start of every conversation, always activate the Serena project by calling `mcp__plugin_serena_serena__activate_project` with `project=freakminimalism` before doing anything else.

---

## Project Overview

**Freak Minimalism** is a Portuguese minimalist clothing/accessories brand. The site is a Next.js e-commerce storefront hosted on Vercel's free tier. It uses Stripe Checkout for payments — there is no database, no user auth, and no CMS. All product data lives in a static TypeScript file.

The primary markets is Portugal only. The site is bilingual (PT/EN) with i18n via react-i18next.

## Tech Stack

- **Framework**: Next.js 16 (App Router, RSC, SSG)
- **React**: 19
- **Styling**: Tailwind CSS 3 + shadcn/ui (Radix UI primitives)
- **i18n**: react-i18next with bundled JSON translations (no HTTP backend)
- **Payments**: Stripe Checkout Sessions (server-side API route)
- **Hosting**: Vercel free tier
- **Language**: TypeScript (strict mode)

## Project Structure

```
src/
  app/
    [category]/           # Category listing page (SSR)
      [id]/               # Product detail page (SSG via generateStaticParams)
        page.tsx          # Server component
        YouMightAlsoLike.tsx  # Client component (needs useTranslation)
    (carts)/cart/         # Cart page
    api/
      stripe/checkout_sessions/route.ts  # Stripe Checkout Session creation
      personalizar/images/route.ts       # Serves customize page image listings
    customize/
      page.tsx            # Customization order page (client component, large)
      data.ts             # Static data: CATEGORIES, COLOR_CODE_MAP, helpers
    success/              # Post-checkout success page
    actions.ts            # Product lookup helpers (pure functions, no async)
    layout.tsx            # Root layout with Providers, Navbar in Suspense
  components/
    cart/                 # Cart UI components
    common/               # Navbar, Footer, SearchInput, I18nProvider, etc.
    products/             # Products grid, SingleProduct, Images
    skeletons/            # Loading skeleton components
    ui/                   # shadcn/ui primitives (accordion, dialog, etc.)
  contexts/
    CartContext.tsx        # Cart state with localStorage persistence
  data/
    products.ts           # SOURCE OF TRUTH for all products (static array)
  types/
    types.ts              # Sole type definitions file (Product, CartItem)
  i18n.ts                 # i18next configuration (bundled translations)
  styles/globals.css      # Global CSS, Tailwind base, background image
```

## Product Data

All products are defined in [src/data/products.ts](src/data/products.ts). Each product's `_id` **is the Stripe Price ID** (e.g. `price_1T3f4wCTQhRcTCnZNDQh84Rk`). This is passed directly to Stripe as the line item price — there is no separate ID mapping.

```typescript
interface Product {
  _id: string;           // Stripe Price ID — used directly in checkout
  translations: {
    en: { name, description, composition, care };
    pt: { name, description, composition, care };
  };
  price: number;         // Display price in EUR
  discountPrice?: number; // Already the discounted amount (NOT a reduction from price)
  images: string[];      // Public paths under /public/images/
  colors: string[];
  sizes: string[];
  categories: string[];  // Lowercase tags e.g. ["hats"], ["tshirts"], ["parcerias"]
}
```

**Important**: `discountPrice` is the actual final price shown to the customer. It is NOT a discount amount to subtract from `price`. Stripe prices are set to the correct final amounts.

## Stripe Integration

- **File**: [src/app/api/stripe/checkout_sessions/route.ts](src/app/api/stripe/checkout_sessions/route.ts)
- Shipping: Portugal only (`allowed_countries: ['PT']`), fixed €5.50 (`amount: 550`)
- Promo codes: resolved server-side via `stripe.promotionCodes.list()` before session creation
- Success URL includes `?session_id={CHECKOUT_SESSION_ID}` — the success page validates this param before clearing the cart. Direct `/success` visits redirect home.
- Required env vars: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`

### Local Stripe access (for scripted catalogue changes)

Secrets live only in `.env.local` (gitignored). `.env.example` documents the
required vars and the exact restricted-key scopes. The npm scripts load
`.env.local` via Node's `--env-file-if-exists`, so no shell exporting is needed:

```
npm run stripe:whoami                       # verify key, account, and scopes
npm run stripe:whoami -- --probe-write      # also test Products write (creates + deletes a throwaway product)
npm run stripe:seed                         # dry run: what would be created
npm run stripe:seed:execute                 # create Products + Prices, write IDs back into products.ts
npm run stripe:names                        # dry run: Stripe product names that drifted from products.ts
npm run stripe:names:execute                # push renames to Stripe
```

Stripe's Product name — not the one in `products.ts` — is what the customer
reads on the Checkout page and on their receipt, so **renaming a product in
`products.ts` is only half the job**: run `stripe:names:execute` after.
[scripts/sync-stripe-names.mjs](scripts/sync-stripe-names.mjs) resolves each
Price ID to its Product and updates any name that has drifted.

When a product sells out and leaves the catalogue, archive it in Stripe
(`products.update(id, { active: false })`) so it stops showing up there.

- Use a **restricted key** (`rk_live_…`), not the full `sk_live_…`. Scopes: Products write, Prices write, Checkout Sessions write, Coupons read, Promotion codes read.
- `src/data/products.ts` holds **livemode** price IDs, so seeding the catalogue needs a live-mode key. The scripts print a LIVE/TEST banner before doing anything.
- [scripts/seed-stripe.mjs](scripts/seed-stripe.mjs) is idempotent — it tags products with `metadata.slug` and reuses matches instead of duplicating.
- The Stripe MCP plugin is an alternative path but needs OAuth from an interactive session (`/mcp`); the scripts above work without it.

## Cart

- Context: [src/contexts/CartContext.tsx](src/contexts/CartContext.tsx)
- Persisted to `localStorage` key `"cart"`
- Variant identity: `_id + color + size` (the `sameVariant` helper). A product can appear multiple times if it has different color/size selections.
- `decrementQuantity` takes a full `CartItem` object, not just an ID.
- Hydration race fixed with a `useRef(false)` flag. The persist effect is declared *before* the hydrate effect so it runs first on mount and skips writing the empty default; keep that order. A `storage` listener keeps several open tabs in sync.

## Routing & Categories

URL slugs are mapped to category tags in [src/app/actions.ts](src/app/actions.ts) via `categorySlugAlias`. Unknown slugs 404 (`isKnownCategory`); categories linked from the menu are listed in `menuCategories` so they stay valid pages even when they sell out — add new menu categories there too. Currently: `/partnerships` → `parcerias`, `/handcraft` → `artesanato`. Add new aliases here when the URL name differs from the category tag in `products.ts`.

The `[category]` segment is cosmetic for product pages — lookup is by `[id]` (Stripe price ID) only. `generateStaticParams` pre-renders every product page at build time.

## i18n

- Config: [src/i18n.ts](src/i18n.ts) — translations are bundled (not fetched at runtime)
- Locale files: `public/locales/en/common.json` and `public/locales/pt/common.json`
- First render is always Portuguese (server and client) so hydration matches; `I18nProvider` switches to the saved/browser language once the page has loaded and is idle, and saves later changes to `localStorage` (`i18nextLng`). Switching earlier makes the streamed Suspense boundaries (Navbar, product grid) fail hydration.
- `useTranslation()` can only be used in client components. Server components must use English fallbacks or extract translated parts into small `"use client"` child components (see `YouMightAlsoLike.tsx` pattern).
- The `Navbar` is wrapped in `<Suspense>` in layout.tsx because it uses `useSearchParams()` (required since Next 14.2).

## Customize Page

- [src/app/customize/page.tsx](src/app/customize/page.tsx) — client component, handles customization orders via WhatsApp
- [src/app/customize/data.ts](src/app/customize/data.ts) — all static data extracted here: `CATEGORIES`, `COLOR_CODE_MAP`, helper functions, WhatsApp phone number
- Translated (PT/EN) via the `customize` group in the locale files. Category/model names, sides (`Frente`/`Trás`), sizes and area labels stay Portuguese in `data.ts` because the WhatsApp message to the shop is always Portuguese; the page translates them only for display (`customize.names`, `customize.sides`, `customize.sizes`, `customize.areas`, each falling back to the Portuguese value). A new model name only needs an English entry in `customize.names` if it isn't already understood in English.
- Images are served by [src/app/api/personalizar/images/route.ts](src/app/api/personalizar/images/route.ts). Path traversal is prevented with `SAFE_SEGMENT = /^[a-zA-Z0-9 ._-]+$/` (spaces allowed — real folder names like `MANGA CUMPRIDA` contain spaces) plus a `path.resolve` prefix check.
- `AbortController` is used for fetch calls so that rapid category/density changes don't cause stale responses to overwrite newer ones.

## Design Constraints

- Background: `fundo.jpeg` with a darkening gradient overlay (defined in `globals.css`). Do not remove this.
- The home page (`/`) has no hero: the tagline bar sits directly above the product grid so products show first on desktop and mobile. (The storefront photo/address block was removed on purpose; `public/images/storefront.webp` is kept if it's ever wanted back.)
- Customize page: the green print-area box over the product photo comes from `printProfileFor(cat, model)` in `customize/data.ts`. Each profile (adult, Queen, Kid, trousers, hat) has its own areas (mm at size M, position as % of the square supplier photo) and an mm→% scale; sized profiles grow with S–XL. Kid Snapback/Fraser/Panama use the hat profile. Single-photo products (Hood, Sweat, Zipp, Hooded Kids, Zipp Kids) have no back photo: the arrows flip to an approximate back (front photo blurred, badge "vista aproximada") so back areas can still be shown.
- Customize colour picker shows swatches whose colours come from `customize/swatches.json`, sampled from the photos by `scripts/build-color-swatches.mjs`. **After adding or replacing photos in `public/images/personalizar/`, first run `node scripts/darken-personalizar-photos.mjs` (black background, removes the supplier logo, shrinks to 1600px; preview with `--out DIR`, check any photos it lists as suspicious), then `npm run swatches`** (a colour without an entry shows a striped placeholder). Photos in front/side/back folders must be named `<Model>_<Colour>_Front|Side|Back.jpg` (or `_F/_L/_C`); a misnamed front photo isn't found by the page.
- Cart icon is a PNG shopping bag (`/carrinho.png`). Keep it; use `drop-shadow` for polish.
- Color scheme: dark site, all new UI should follow dark theme conventions.

## Supabase / FREAK CARD Integration

The storefront connects to the **FREAK CARD** loyalty app (repo: `~/Documents/FREAK-CLIENTE`) via Stripe webhooks.

### How it works

1. The cart page exposes a **"FREAK CARD email"** field (`freakCardEmail` state in the cart component).
2. On checkout, `freakCardEmail` is sent to `/api/stripe/checkout_sessions` as part of the request body.
3. The checkout route sets `customer_email: freakCardEmail` and `metadata.source: 'freakminimalism'` on the Stripe Session.
4. Stripe fires `checkout.session.completed` to the FREAK CARD Supabase Edge Function (`stripe-webhook` v2).
5. The webhook inserts a `purchases` row, then calls `attribute_purchase(p_purchase_id)`. That RPC resolves the member from `metadata.freak_user_id` when the cart forwarded a signed-in member's uuid, and falls back to matching `customer_email` for guests. It awards **5 points per €**.

### Key files in this repo

- `src/app/api/stripe/checkout_sessions/route.ts` — accepts `freakCardEmail` from body, passes it to Stripe
- `src/app/(carts)/cart/` — cart UI including the FREAK CARD email input

### Supabase project (FREAK CARD)

- **Project ID**: `ckqhzjicmtbowuikrerw` (region: eu-north-1)
- **Edge Function**: `stripe-webhook` — receives all Stripe events for this Stripe account (`acct_1RclOgCTQhRcTCnZ`)
- The webhook handles events from both the storefront and the FREAK CARD subscription flows on the same endpoint.

### Stripe

- **Account**: FREAK MINIMALISM (`acct_1RclOgCTQhRcTCnZ`) — **LIVEMODE**
- Webhook must subscribe to: `checkout.session.completed`, `charge.refunded`, `invoice.paid`, `customer.subscription.*`

### npm / dependencies

After editing `package.json` (e.g. bumping `stripe` version), run `npm install` in this directory to update `node_modules` and `package-lock.json`, then commit `package-lock.json`.

---

## Known Limitations / Non-Issues

- `npm audit` flags `i18next` (moderate, prototype issue when merging untrusted resources). Translations are bundled, so it doesn't apply here; the fix is a major version bump (i18next 27).
- No image optimization beyond Next's built-in `<Image>` — Vercel free tier has limited optimization quota, so some images use plain `<img>` tags intentionally.
- No database — product catalog changes require editing `src/data/products.ts` and redeploying.

## Adding a New Product

1. Add an entry to `src/data/products.ts` with `_id` set to `price_TODO_<slug>`,
   then run `npm run stripe:seed:execute` — it creates the Stripe Product +
   Price and writes the real ID back. (Or paste an existing Price ID straight
   from the Stripe dashboard.)
2. Add product images to `public/images/products/<slug>/`, numbered `1.webp`, `2.webp`, ... — one folder per product. Source photos are converted with sharp: `.rotate()` (bakes in EXIF orientation), resized to 2400px on the long side, WebP quality 90. That lands ~150-500KB per image and matches the `aspect-[2/3]` product grid at 1600x2400.
3. If it belongs to a new category, add nav links in the Navbar and a `categorySlugAlias` entry in `actions.ts` if the URL slug differs from the category tag.

4. Run `npm run game:export` to refresh the "Keep It Minimal" game on the FREAK CARD site (writes product thumbnails + `js/jogo-produtos.js` into `../FREAK-CLIENTE`), then commit there and bump `CACHE` in its `sw.js`.

Products tagged with the `test` category are excluded from `storefrontProducts` (used by the home page and search) but stay in `products`, so they keep a working direct URL at `/test/<price-id>` for end-to-end checkout tests.

## Security headers

`next.config.js` sends a Content-Security-Policy plus `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` and `Permissions-Policy` on every route. The CSP allows only this domain (`'self'`), with inline scripts allowed because Next inlines page data (nonces would turn off static pre-rendering). **Adding anything loaded from another domain** (an embed, a font CDN, a chat widget, an external image host) **needs that domain added to the matching CSP directive**, or the browser blocks it. Stripe Checkout is a full-page redirect and links (WhatsApp, Instagram) are navigation, so neither needs an entry.

## Common Gotchas

- `params` in App Router pages is a `Promise` — always `await` it: `const { id } = await params`.
- Never add `"use client"` to a page that can be a server component — it disables SSG and deoptimizes to client rendering.
- `useSearchParams()` always requires a `<Suspense>` wrapper in the parent.
- The `CartItem` type is the single source of truth in `src/types/types.ts`. Do not redefine it elsewhere.
- `decrementQuantity` accepts a full `CartItem`, not an ID string.
