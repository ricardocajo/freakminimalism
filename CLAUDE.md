# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Serena

At the start of every conversation, always activate the Serena project by calling `mcp__plugin_serena_serena__activate_project` with `project=freakminimalism` before doing anything else.

---

## Working safely (read first)

The person you work with may not be a software engineer, so the engineering judgement is yours. The full rules are in `../FREAK-CLIENTE/CLAUDE.md` and apply here too. In short:
- **Explain first, in plain words.** Ask and wait for an explicit "yes" before anything live or hard to undo:
  - pushing to `main` (it deploys the shop);
  - any Stripe change (live mode, real money);
  - SQL or settings on Supabase;
  - Vercel environment variables;
  - deleting anything.
- **Secrets never go in tracked files, commits or replies.** They live only in `.env.local`, Vercel env vars or Supabase secrets. If one leaks, tell the owner and rotate it. The Supabase anon key is public; the secret/service_role key must never reach Vercel or browser code.
- **Never trust the browser.** Prices, discounts, shipping, member plan and stock are decided in the checkout route (`src/app/api/stripe/checkout_sessions/route.ts`), never from what the cart sends.
- **Never turn off a protection to make something work.** That includes CSP, webhook signature checks, server-side validation and RLS.
- **Test what you changed and say how.** Keep this file and `TODO.md` true in the same commit.
- **FREAK CARD work** (points, member plans, the cart's member login) follows `../FREAK-CLIENTE/docs/FREAK-CARD-PLAN.md`.

## Project Overview

**Freak Minimalism** is a Portuguese minimalist clothing/accessories brand. The site is a Next.js e-commerce storefront hosted on Vercel's free tier. It uses Stripe Checkout for payments — there is no database, no user auth, and no CMS. All product data lives in a static TypeScript file.

The only market is Portugal (checkout ships to Portuguese addresses only). The site is in Portuguese, English and Spanish (PT/EN/ES) with i18n via react-i18next.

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
    delivery/             # Delivery info (Portugal only; price from lib/shop.ts)
    safe-shopping/        # "Compra segura": how payment, delivery and help work (only state what is true today)
    size-guide/           # Supplier size charts per category (`charts` list in page.tsx)
    success/              # Post-checkout success page
    actions.ts            # Product lookup helpers (pure functions, no async)
    layout.tsx            # Root layout with Providers, Navbar in Suspense, site-wide metadata
    sitemap.ts, robots.ts # Generated from the catalogue (see SEO)
  components/
    cart/                 # Cart UI components
    common/               # Navbar, Footer, SearchInput, I18nProvider, etc.
    products/             # Products grid, SingleProduct, Images
    skeletons/            # Loading skeleton components
    ui/                   # shadcn/ui primitives (accordion, dialog, etc.)
  contexts/
    CartContext.tsx        # Cart state with localStorage persistence
  lib/
    search.ts             # Search over name, category, colour and synonyms (add words people type to SYNONYMS)
    whatsapp.ts           # Shop number, whatsappHref()
    shop.ts               # Shipping rate, test-cart rule, formatPrice: shared by checkout and the UI
    site.ts               # SITE_URL (from NEXT_PUBLIC_SITE_URL)
    freakCardAuth.ts      # FREAK CARD sign-in in the browser (code by email, session)
    freakCardServer.ts    # Asks Supabase for the member's perks (checkout route only)
    memberPerks.ts        # orderPerks(): what a plan takes off an order, shared by cart and checkout
    release.ts, useLaunch.ts # Launch dates (`releaseAt`) and members' early access
    email.ts              # Email validation
  libs/utils.ts           # resolveLang, misc helpers
  helpers/colorMapping.ts # Product colour name → CSS colour for swatches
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
    es: { name, description, composition, care };
  };
  price: number;         // Display price in EUR
  discountPrice?: number; // Already the discounted amount (NOT a reduction from price)
  images: string[];      // Public paths under /public/images/
  colors: string[];      // used when there is no `blank` (and always for unique pieces)
  sizes: string[];
  categories: string[];  // Lowercase tags e.g. ["hats"], ["tshirts"], ["parcerias"]
  edition?: "unique" | "made-to-order"; // default made-to-order
  blank?: string;        // BLANKS id in data/options.ts: sizes/colours come from the blank
  photoColors?: Record<string, string>; // colours seen in the photos → the photo showing each; the only ones sold
  threadColors?: "all" | string[]; // THREAD_COLORS ids the customer may pick instead of the photo's
}
```

**Options.** Every page, the cart and the checkout route read a product's
sizes/colours/thread colours through `productOptions()` in
[src/data/options.ts](src/data/options.ts) (never `product.colors` directly).
`BLANKS`, `THREAD_COLORS`, `MADE_TO_ORDER_DAYS` and `CUSTOM_DAYS` live there.
`photoColors` limits a product to the colours in its photos (blank colour ids for
products with a `blank`) and gives the photo shown in the gallery and cart for
each. A colour the blank doesn't have makes the build fail on purpose. Without
`photoColors`, a product with a `blank` offers every colour of the blank.
The colour of the first photo starts selected; the size never does (a wrong
default would be ordered by mistake). The thread colour is optional: none means
"as in the photo" ("linha como na foto" in the payment description).

**Catalogue data comes from `docs/catalogue-data.xlsx`.** Edit the spreadsheet
(prices, sizes, colours you can sell, thread colours, embroidery/patch prices,
lead times), then run `npm run catalogue:import`: it rewrites
`src/data/catalogue.generated.ts` (never edit that by hand) and lists any
problem. Blank colours are the supplier photo names (as the Personalizar page
shows them), narrowed to the sheet's "Colours you can sell"; their PT/EN/ES
names are in `src/data/colour-names.json` (supplier photos named only by a code, e.g. `39.png`, get their name from `COLOR_CODE_MAP` in `customize/data.ts`, chosen from the photo's colour), and the import lists any colour
missing there or two colours that would read the same. The sheet's "Products"
tab is not imported: a product's `edition`, `blank` and `threadColors` are set
in `products.ts`.

**One-off pieces** (`edition: "unique"`) sell once (max 1 per order). Stripe is
the record: the storefront webhook `src/app/api/stripe/webhook/route.ts`
(`STRIPE_WEBHOOK_SECRET`, event `checkout.session.completed`) archives the
Stripe Product and writes `sold_session` on the price; `src/lib/stock.ts`
treats an archived product/price as sold. `/api/stock` (cached 60 s) feeds
`useSoldOut()`: grids and search hide sold pieces, the product page shows
"Vendida". Checkout refuses them (`sold_out`) and gives sessions with one a
30-min expiry. A second payment for the same piece gets `oversold` in its
metadata: refund it. `scripts/stripe-restock.mjs <priceId>` puts one back.

**Launches** (`releaseAt`, ISO date with time zone, e.g. `"2027-01-15T18:00:00Z"`):
until then the product stays out of the grids, search and sitemap; its direct
link shows "Disponível a …" and only members with early access can buy it
(Ultimate 48 h before, Mega 24 h). The checkout refuses everyone else
(`not_released`). The page unlocks by itself at launch time, but the grids and
sitemap are built at deploy: **redeploy at launch time** so it appears in them.

**Counted pieces** (`edition: "stock"`) are ready-made and sold in fixed colours/sizes (no blank, no thread choice). Their units live on the Stripe price, metadata `stock` = JSON `{"<colour>|<size>": units}` (`src/lib/stock.ts`). The store program (Freak Gest, through the Supabase function `site-produtos` in the FREAK-CLIENTE repo) writes it when it puts a piece on sale or changes the units; the storefront webhook takes paid units off (sessions already counted are kept in `stock_sessions`). `/api/stock` returns `units` per price ID; the product page greys out sizes with 0 and shows how many are left; checkout refuses more than is left (`not_enough_stock`) and gives such sessions the 30-min expiry. A second payment beyond what was left gets `oversold`: refund it.

**Freak Gest edits this catalogue.** The Supabase function `site-produtos` (FREAK-CLIENTE repo) adds and removes products here: it creates the Stripe Product + Price, then commits the new block to `products.ts` (after the last product of the same first category) and the photos to `public/images/products/<folder>/N.webp` in one commit, authored "Freak Gest". A price change is a new Stripe price and a new `_id`. Keep the block format (two-space `{` … `},` per product) so it can find them.

**Important**: `discountPrice` is the actual final price shown to the customer. It is NOT a discount amount to subtract from `price`. Stripe prices are set to the correct final amounts.

## Stripe Integration

- **File**: [src/app/api/stripe/checkout_sessions/route.ts](src/app/api/stripe/checkout_sessions/route.ts)
- Shipping: Portugal only (`allowed_countries: ['PT']`, which includes Madeira and the Azores), flat rate from `SHIPPING_CENTS` in [src/lib/shop.ts](src/lib/shop.ts), free from `FREE_SHIPPING_THRESHOLD_CENTS` (100 €, counted on the subtotal **before** promo codes) via `shippingCentsFor()`. The cart total and free-shipping hint, the product-page shipping note, the delivery page and the product JSON-LD all read these constants — change shipping there, never as a literal.
- Every cart line's colour/size/thread is checked against `productOptions()`. Catalogue lines go to Stripe grouped by price ID; the variants are in session metadata `items` (`priceId:size:color:thread:qty;…`, split into `items_2`… past 500 chars) and in the payment description. Customised pieces (Personalizar) go as `price_data` lines priced on the server, with `custom_N` / `custom_N_notes` metadata.
- Stripe's page language follows the site: the cart sends `locale`, the route sets `locale: 'pt' | 'en-GB' | 'es'` and a matching shipping label.
- Promo codes: resolved server-side via `stripe.promotionCodes.list()` before session creation
- Success URL includes `?session_id={CHECKOUT_SESSION_ID}` — the success page validates this param before clearing the cart. Direct `/success` visits redirect home. The page stays open (no timed redirect) and says what happens next.
- Required env vars: `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_SITE_URL`; `STRIPE_WEBHOOK_SECRET` once one-off pieces are used.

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
- `localStorage` is the store: the context reads it with `useSyncExternalStore` (server and hydration render see an empty cart, then the saved one), and every change writes it straight back. It also listens to `storage`, so several open tabs stay in sync. `hydrated` (false on the server/first render) lets pages avoid flashing "empty cart".
- Anything rendering a cart-derived value inside a Suspense boundary that can hydrate late (the Navbar) must gate it on its own `useSyncExternalStore` hydration flag, or a saved cart makes it differ from the server HTML (see the cart badge in `Navbar.tsx`).
- The cart's checkout panel is `sticky`, not `fixed`, so the footer is never hidden behind it on phones. Its total includes shipping (same rule as checkout); the promo and FREAK CARD fields fold into tap-to-open rows to keep it short.
- Variant identity: `_id + color + size + threadColor` (the `sameVariant` helper). A product can appear multiple times if it has different selections. Saved lines whose options no longer exist are dropped on load.
- Customised pieces from Personalizar are cart items with `_id: "custom:<uuid>"` and a `custom: CustomSpec`; `reconcileCustom` re-validates the spec (`customize/validate.ts`) and re-prices it (`customize/pricing.ts`) on load and on every change (patch prices depend on the quantity). `addToCart(item, quantity)` takes a starting quantity.
- `decrementQuantity` takes a full `CartItem` object, not just an ID.

## Routing & Categories

URL slugs are mapped to category tags in [src/app/actions.ts](src/app/actions.ts) via `categorySlugAlias`. Unknown slugs 404 (`isKnownCategory`); categories linked from the menu are listed in `menuCategories` so they stay valid pages even when they sell out — add new menu categories there too. Currently: `/partnerships` → `parcerias`, `/handcraft` → `artesanato`. Add new aliases here when the URL name differs from the category tag in `products.ts`.

The `[category]` segment is cosmetic for product pages — lookup is by `[id]` (Stripe price ID) only. `generateStaticParams` pre-renders every product page at build time.

## i18n

- Config: [src/i18n.ts](src/i18n.ts) — translations are bundled (not fetched at runtime)
- Locale files: `public/locales/{pt,en,es}/common.json` — every key must exist in all three (Spanish has no fallback file). Products carry `pt`, `en` and `es` text; `resolveLang` picks the side to show.
- `initAsync: false` in `i18n.ts`: translations are bundled, and i18next's default async init left `t` not ready in some server renders (hydration mismatch).
- Catalogue values are stored as-is in `products.ts` (colours in English, `Tamanho Único` in Portuguese) and translated only for display via the `colors` and `sizes` groups: `t(`colors.${c}`, { defaultValue: c })`. A new colour needs an entry in both files.
- Prices are shown with `formatPrice()` from `src/lib/shop.ts` (`16,00 €` / `€16.00`), never `${price}€`.
- First render is always Portuguese (server and client) so hydration matches; `I18nProvider` switches to the saved/browser language once the page has loaded and is idle, and saves later changes to `localStorage` (`i18nextLng`). Switching earlier makes the streamed Suspense boundaries (Navbar, product grid) fail hydration.
- `useTranslation()` can only be used in client components. Server components must use English fallbacks or extract translated parts into small `"use client"` child components (see `YouMightAlsoLike.tsx` pattern).
- Wording: Portuguese is European Portuguese with informal *tu* ("Insere", "Tens", never "você"/"Insira"); English is British ("Customise", "Colour", "Trousers", "shop"); Spanish is Spain Spanish with informal *tú*, like the Portuguese. Headings use sentence case in both. A page has one name everywhere — menu, footer, page heading and tab title (`Personalizar`/`Customise`, `Entrega`/`Delivery`) — and the brand is written `FREAK CARD`. All visible text, including `aria-label`s, goes through the locale files.
- Page titles use the `glow-title` class (the animated glow from the About page's "Essência"); add it to any new page's main heading, plus `mx-auto` if the heading is centred.
- The `Navbar` is wrapped in `<Suspense>` in layout.tsx because it uses `useSearchParams()` (required since Next 14.2).

## Customize Page

- [src/app/customize/page.tsx](src/app/customize/page.tsx) — guided order in four steps (piece → colour & size → embroidery → summary; patches: piece → size → design → summary) with a stepper and a sticky price bar. Pedido Especial is a WhatsApp link on the first step.
- [data.ts](src/app/customize/data.ts) — `CATEGORIES` (each model has a card `image`: a real front photo, white so it reads on the dark page), print profiles and areas, size scaling (`SIZE_FACTOR`: XS–3XL, kids 2–14 anos; it stops growing above XL), `densityOptions`.
- Defaults: the first position of the profile (smallest, cheapest) and the colour of the model's card photo start selected; one position always stays. "Continuar" is never disabled: it scrolls to what is missing (`stepMissing`). Without a design file the customer ticks "envio por WhatsApp" and the summary ends on WhatsApp.
- Each step is a history entry (`?step=N`), so the phone's back button goes back a step. The order is kept in `sessionStorage` ([draft.ts](src/app/customize/draft.ts)) and survives a refresh.
- [pricing.ts](src/app/customize/pricing.ts) — base price per blank (`blankIdFor`: `king-t-shirt-150`, `chapeus-basebol`…, the ids of the "Blanks" tab), price per embroidery tier (`AREA_TIER`), patch prices by size and quantity, all from `catalogue.generated.ts`. `sizesForModel` / `sellableColors` give a model's sizes and colours from its blank (page and `validate.ts`). **A model without a price can't be bought online**: its summary ends in a WhatsApp order instead. Patches sell online up to 50 units and 200 mm (the largest bracket); beyond that, a WhatsApp quote.
- [validate.ts](src/app/customize/validate.ts) (shared by cart and checkout), [describe.ts](src/app/customize/describe.ts) (Portuguese text for Stripe/WhatsApp; `customDescriptionFor` translates for the cart), [useGarmentPhotos.ts](src/app/customize/useGarmentPhotos.ts) (photo folder, colours, views), `components/Preview.tsx`, `components/DesignDrop.tsx`.
- Design files upload from the browser to Supabase Storage (see "Design uploads" below); online checkout needs a design for every chosen position.
- Category/model names, sides, sizes and area labels stay Portuguese in `data.ts` (the shop reads them on Stripe and WhatsApp); the page translates them only for display, in Portuguese too (King → Homem, "150 g/m² — Luanda" → "Normal") (`customize.names`, `customize.densities`, `customize.sides`, `customize.sizes`, `customize.areas`, falling back to the Portuguese value).
- Images are listed by [src/app/api/personalizar/images/route.ts](src/app/api/personalizar/images/route.ts). Path traversal is prevented with `SAFE_SEGMENT = /^[a-zA-Z0-9 ._-]+$/` (spaces allowed — real folder names like `MANGA CUMPRIDA` contain spaces) plus a `path.resolve` prefix check.
- `AbortController` is used for fetch calls so that rapid model/density changes don't cause stale responses to overwrite newer ones. Arrow keys switch views only while the photo has focus.

## Design Constraints

- Background: `fundo.jpeg` with a darkening gradient overlay (defined in `globals.css`). Do not remove this.
- The home page (`/`) has no hero: the tagline bar sits directly above the product grid so products show first on desktop and mobile. (The storefront photo/address block was removed on purpose; `public/images/storefront.webp` is kept if it's ever wanted back.)
- Customize page: the green print-area box over the product photo shows from the embroidery step on (never on "Cor e tamanho") and comes from `printProfileFor(cat, model)` in `customize/data.ts`. Each profile (adult, Queen, Kid, trousers, hat) has its own areas (mm at size M, position as % of the square supplier photo) and an mm→% scale; sized profiles grow with the size (up to XL). Kid Snapback/Fraser/Panama use the hat profile. Single-photo products (Hood, Sweat, Zipp, Hooded Kids, Zipp Kids) have no back photo: the arrows flip to an approximate back (front photo blurred, badge "vista aproximada") so back areas can still be shown.
- Customize colour picker shows swatches whose colours come from `customize/swatches.json`, sampled from the photos by `scripts/build-color-swatches.mjs`. **After adding or replacing photos in `public/images/personalizar/`, first run `node scripts/darken-personalizar-photos.mjs` (black background, removes the supplier logo, shrinks to 1600px; preview with `--out DIR`, check any photos it lists as suspicious), then `npm run swatches`** (a colour without an entry shows a striped placeholder). Photos in front/side/back folders must be named `<Model>_<Colour>_Front|Side|Back.jpg` (or `_F/_L/_C`); a misnamed front photo isn't found by the page.
- Cart icon is a PNG shopping bag (`/carrinho.png`). Keep it; use `drop-shadow` for polish.
- Color scheme: dark site, all new UI should follow dark theme conventions.
- Size charts open over the page (`SizeGuideButton`, chart per blank in `data/sizeCharts.ts`) so choices aren't lost. A new blank with a chart needs an entry there.
- Phones first: product grids are two columns below `sm`; text inputs use `text-base sm:text-sm` (iOS zooms into inputs under 16px); nothing may overflow sideways (wide content such as size charts scrolls inside its own `overflow-x-auto` box). Check new UI at 360px and 390px wide as well as desktop.

## Supabase / FREAK CARD Integration

The storefront connects to the **FREAK CARD** loyalty app (repo: `~/Documents/FREAK-CLIENTE`) via Stripe webhooks.

### How it works

1. In the cart, "És membro FREAK CARD? Entra para teres as tuas vantagens" ([src/components/cart/FreakCardPanel.tsx](src/components/cart/FreakCardPanel.tsx)): email → the same 6-digit code as the card app → "Olá Ana · Ultimate Freak". [src/lib/freakCardAuth.ts](src/lib/freakCardAuth.ts) talks to Supabase Auth with plain `fetch` and the public anon key; the session stays in `localStorage` (`fc_shop_session`) on this site only. The shop never creates accounts (`create_user: false`).
2. On checkout, the cart sends the member's access token (`freakCardToken`). The route calls `fm_beneficios` on Supabase with it ([src/lib/freakCardServer.ts](src/lib/freakCardServer.ts)); Supabase checks the token. The answer, never the browser, decides: 10 % via Stripe coupon `FC_MEMBER_10` (bigger promo code wins, the cart is told), free shipping, and for Ultimate one small embroidery off one customised garment a month.
3. Session metadata: `freak_user_id`, `fc_tier`, `fc_benefits` (`discount,shipping,embroidery`: the monthly perks this order used, which `fm_beneficios` counts) and `source: 'freakminimalism'`. Guests pay as before; points still reach them if their Stripe email matches their FREAK CARD account.
4. Stripe fires `checkout.session.completed` to the FREAK CARD `stripe-webhook` function (endpoint `we_1UjMLHCTQhRcTCnZ834Mzewr`, API 2024-06-20), which inserts a `purchases` row and calls `attribute_purchase`: **3 points per € of goods (shipping excluded) times the plan multiplier** (×1 / ×1.5 Mega / ×2 Ultimate).

The old `fc_member` cookie and free-text email field are gone (the card app no longer writes the cookie).

### Key files in this repo

- `src/app/api/stripe/checkout_sessions/route.ts` — asks `fm_beneficios`, applies the perks
- `src/components/cart/FreakCardPanel.tsx`, `src/lib/freakCardAuth.ts`, `src/lib/freakCardServer.ts`, `src/lib/supabasePublic.ts`

### Supabase project (FREAK CARD)

- **Project ID**: `ckqhzjicmtbowuikrerw` (region: eu-north-1)
- **Edge Function**: `stripe-webhook` — receives all Stripe events for this Stripe account (`acct_1RclOgCTQhRcTCnZ`)
- The webhook handles events from both the storefront and the FREAK CARD subscription flows on the same endpoint.

### Local Supabase access

`SUPABASE_ACCESS_TOKEN` (Management API: SQL, logs, functions) and/or
`SUPABASE_SECRET_KEY` (data API, bypasses RLS) go in `.env.local` — local/admin
use only, never on Vercel. `npm run supabase:whoami` checks them. SQL runs via
`POST https://api.supabase.com/v1/projects/<ref>/database/query` with `{ "query": "…" }`.

### Local Vercel access

`VERCEL_TOKEN` (plus `VERCEL_TEAM_ID` if the project is under a team) in
`.env.local` gives the REST API at `https://api.vercel.com` (Bearer token):
deployments, build logs, env vars. Local/admin only. `npm run vercel:whoami`
lists the projects it can see and their last production deploy.

### Design uploads (Storage)

- Private bucket `customize-designs` (migration in FREAK-CLIENTE `supabase/migrations/20261205_customize_designs_bucket.sql`): 15 MB, png/jpg/webp/svg/pdf.
- The browser uploads with the **public anon key** ([src/lib/designUploads.ts](src/lib/designUploads.ts)); the only rule lets anon *insert* under `pending/<uuid>/` — no read, list, overwrite or delete. No Supabase secret is on Vercel.
- The shop opens files in the Supabase dashboard; the path is in the Stripe payment metadata (`custom_N`). `scripts/cleanup-designs.mjs` (local, secret key) deletes old files.

### Stripe

- **Account**: FREAK MINIMALISM (`acct_1RclOgCTQhRcTCnZ`) — **LIVEMODE**
- Webhook must subscribe to: `checkout.session.completed`, `charge.refunded`, `invoice.paid`, `customer.subscription.*`

### npm / dependencies

After editing `package.json` (e.g. bumping `stripe` version), run `npm install` in this directory to update `node_modules` and `package-lock.json`, then commit `package-lock.json`.

---

## Known Limitations / Non-Issues

- No image optimization beyond Next's built-in `<Image>` — Vercel free tier has limited optimization quota, so some images use plain `<img>` tags intentionally.
- No database — product catalog changes require editing `src/data/products.ts` and redeploying.

## Adding a New Product

1. Add an entry to `src/data/products.ts` with `_id` set to `price_TODO_<slug>`,
   then run `npm run stripe:seed:execute` — it creates the Stripe Product +
   Price and writes the real ID back. (Or paste an existing Price ID straight
   from the Stripe dashboard.)
2. Add product images to `public/images/products/<slug>/`, numbered `1.webp`, `2.webp`, ... — one folder per product. Source photos are converted with sharp: `.rotate()` (bakes in EXIF orientation), resized to 2400px on the long side, WebP quality 90. That lands ~150-500KB per image and matches the `aspect-[2/3]` product grid at 1600x2400.
3. Fill in `name`, `description`, `composition` and `care` in all three languages (`pt`, `en`, `es`) (they are the page's text for shoppers and Google; leave `composition` empty if unknown and it isn't shown). For a product with a `blank`, set `photoColors` to the colours in the photos. A colour not used before needs an entry in the `colors` group of both locale files and in `helpers/colorMapping.ts`.
4. If it belongs to a new category, add nav links in the Navbar, a `categorySlugAlias` entry in `actions.ts` if the URL slug differs from the category tag, the slug in `CATEGORY_PATHS` (`src/app/sitemap.ts`) and, for an aliased slug, `menuKeyFor` in `src/app/[category]/page.tsx` (tab title).

5. Run `npm run game:export` to refresh the "Keep It Minimal" game on the FREAK CARD site (writes product thumbnails + `js/jogo-produtos.js` into `../FREAK-CLIENTE`), then commit there and bump `CACHE` in its `sw.js`.

Products tagged with the `test` category are excluded from `storefrontProducts` (used by the home page and search) but stay in `products`, so they keep a working direct URL at `/test/<price-id>` for end-to-end checkout tests.

## SEO

`src/app/sitemap.ts` (pages, menu categories, every storefront product) and `src/app/robots.ts` are generated from the catalogue. Product pages emit schema.org `Product` JSON-LD (price, availability, shipping) and an Open Graph image (first product photo); the site-wide share image is `public/montra.jpg`, set in `layout.tsx`. Metadata is Portuguese.

## Security headers

`next.config.js` sends a Content-Security-Policy plus `nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy` and `Permissions-Policy` on every route. The CSP allows only this domain (`'self'`) — plus the FREAK CARD Supabase project in `connect-src`, for design uploads — with inline scripts allowed because Next inlines page data (nonces would turn off static pre-rendering). **Adding anything loaded from another domain** (an embed, a font CDN, a chat widget, an external image host) **needs that domain added to the matching CSP directive**, or the browser blocks it. Stripe Checkout is a full-page redirect and links (WhatsApp, Instagram) are navigation, so neither needs an entry.

## Common Gotchas

- `params` in App Router pages is a `Promise` — always `await` it: `const { id } = await params`.
- Never add `"use client"` to a page that can be a server component — it disables SSG and deoptimizes to client rendering.
- `useSearchParams()` always requires a `<Suspense>` wrapper in the parent.
- The `CartItem` type is the single source of truth in `src/types/types.ts`. Do not redefine it elsewhere.
- `decrementQuantity` accepts a full `CartItem`, not an ID string.
- `npm run build` without `.env.local` fails while collecting the Stripe route (the client is created at import). For a local build/run, pass a placeholder: `STRIPE_SECRET_KEY=sk_test_placeholder NEXT_PUBLIC_SITE_URL=http://localhost:3000 npm run build`.
- `agentRules: false` in `next.config.js` stops `next dev` (when run by an AI agent) from writing an `AGENTS.md`; this file is the agent guide.
