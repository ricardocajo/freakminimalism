# To do

Last checked: 30 Dec 2026 (live site, Stripe account and FREAK CARD setup).

## Test purchases (you, with a real card; refund them after)

Checked on the live site up to the Stripe page, without paying: Stripe's
language and shipping line (PT/EN/ES), the back arrow (the cart is kept), a
valid and a made-up promo code, and a
T-shirt with two uploaded designs (price, `custom_1`, both files stored). Only
a real payment can prove these:

- [ ] **Shop + FREAK CARD:** in the cart, open "És membro FREAK CARD?", sign in
  with the emailed code and buy a hoodie without changing the thread colour.
  With an Ultimate account the total loses 10% and the shipping, and Stripe
  shows the same total as the cart. The payment description starts with
  "[Ultimate Freak]", has the size and colour and says "linha como na foto";
  the points appear on the card (3 per €, times the plan, shipping excluded).
  Refund it: the points go away.
- [ ] **Free embroidery (Ultimate):** customise a T-shirt with a small
  embroidery: 5 € come off. After paying, the next one the same month pays it.
- [ ] **One-off piece:** see "One-off pieces" below.
- [ ] **Restricted promo code** (first order only, or a minimum amount): the
  cart shows the "invalid code" message. No such code exists today, so test it
  when you create one.

## Small things only you can do

- [ ] **Google Search Console:** submit
  `https://www.freak-minimalism.com/sitemap.xml` (the file works, 45 pages).
- [ ] **Share preview:** paste a product link into WhatsApp → photo and name
  show (the tags and the photo load for WhatsApp; only the look is left).

## Decisions (you say yes, Claude does it)

- [ ] **Prices in dollars on Stripe:** in some of the tests Stripe offered US
  dollars first, with a 4% conversion fee. It is Stripe's "Adaptive Pricing";
  it can be turned off in the Stripe dashboard so everyone pays in euros.

## Online orders for Personalizar (live since 5 Dec 2026)

Prices, sizes, colours and thread colours come from `docs/catalogue-data.xlsx`.
To change them: edit the spreadsheet, then ask Claude (or run
`npm run catalogue:import`), check the site and deploy.

1. Where to find a customer's design: open the payment in Stripe → metadata
   `custom_1`, `custom_2`… Each one lists what to make and the design file
   path (`pending/<id>/<file>`). Open it in Supabase → FREAK CARD project →
   Storage → `customize-designs` → `pending` → that folder.
2. Once a month, after the orders are made, clear old files:
   `node --env-file-if-exists=.env.local scripts/cleanup-designs.mjs`
   (dry run; add `--execute` to delete; `--days 30` to change the age).
3. Supplier colours that only have a code (Tejobrinde hats, Queen hoods,
   kids' hoodies…) are named after the colour of their photo in
   `COLOR_CODE_MAP` (`src/app/customize/data.ts`). A new code needs an entry
   there and in `src/data/colour-names.json`, then `npm run catalogue:import`.

## One-off pieces

On sale now: Espanta-Espíritos Médio and Pintura «-» (`edition: "unique"` in
`products.ts`). None has sold yet.

Already set up (5 Dec 2026): Stripe webhook `we_1UjJ2rCTQhRcTCnZJxieAZUj`
→ `https://www.freak-minimalism.com/api/stripe/webhook`
(checkout.session.completed), and `STRIPE_WEBHOOK_SECRET` on Vercel
(Production). Signed events are accepted on the live site.

1. [ ] Test: buy a unique piece → its Stripe Product becomes archived, the piece
   disappears from the grid within a minute and its page says "Vendida".
2. To put a piece back on sale (cancelled order):
   `node --env-file-if-exists=.env.local scripts/stripe-restock.mjs <priceId>`.
3. If two people pay for the same piece at once, the second payment gets
   `oversold` in its metadata (and a log line in Vercel): refund it from the
   Stripe dashboard.

## Product composition

Clothes (T-shirts, hoodies, sweats) say "100% algodão". Hats, the apron,
the tote bag, the towel, the 3D pieces, handcraft and art have an empty
composition, so the page doesn't show it. Fill it in in `src/data/products.ts`
once known.

## Product colours

Each product sells only the colours in its photos (`photoColors` in
`products.ts`), matched to the supplier's colours and confirmed by the owner.

- [ ] Boné FM (you): the version with a white mesh is on sale without a photo. Add one.
- [ ] Products added by Freak Gest get no `photoColors`: if one has a `blank`,
  it offers every colour of it until `photoColors` is added. None on sale is
  affected (30 Dec 2026). The fix is a colour choice in the store program and
  in its `site-produtos` function (FREAK-CLIENTE repo).

## Returns, privacy and terms

The site has a short "Compra segura" page (`/safe-shopping`). The full legal
pages wait for the business details: draft in `docs/legal-pages-draft.md`.

## Islands delivery time

The Delivery page says "Prazo em avaliação" (under assessment) for Madeira
and the Azores. Once you know the carrier's time, put it in
`deliveryPage.shippingOptions.islands.duration` in the three locale files.

