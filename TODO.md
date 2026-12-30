# To do

## Waiting on you

- **FREAK CARD points**: no shop purchase reaches the card yet (no Stripe
  webhook points at its `stripe-webhook` function). Plan and decisions:
  `../FREAK-CLIENTE/docs/FREAK-CARD-PLAN.md`. The "FREAK CARD email" test
  below can only pass after its Phase 1.

## Tests to run after deploying the review fixes

These need the real Stripe key, so they couldn't be run locally. Do them on
the Vercel preview of the `review-fixes` branch (or right after it goes live).

- [ ] **Normal checkout:** add a product, press Continue, reach the Stripe
  page. Cancel and check you land back on the cart.
- [ ] **Valid promo code:** type a real code in the cart → the Stripe page
  shows the discount.
- [ ] **Made-up promo code** (e.g. `NAOEXISTE`) → the cart shows "Este código
  promocional não existe, expirou ou não se aplica a esta encomenda" and does
  not go to Stripe.
- [ ] **Restricted promo code** (first order only, or a minimum amount the cart
  doesn't reach) → the same "invalid code" message, not the generic error. If
  you get the generic "Não foi possível iniciar o pagamento", tell Claude:
  the way Stripe reports that error needs adjusting.
- [ ] **No promo code:** the Stripe page shows its own "Add promotion code"
  field.
- [ ] **FREAK CARD email:** a valid member email arrives pre-filled on the
  Stripe page; after paying, the points appear on that FREAK CARD account.
- [ ] **Customize page:** switch to English, pick a product, press "Send order
  on WhatsApp" → the message is still in Portuguese.
- [ ] **Stripe page language:** with the site in English, the Stripe page opens
  in English and the shipping line reads "Shipping (Portugal)"; in Portuguese
  it opens in Portuguese with "Envio para Portugal"; in Spanish it opens in
  Spanish with "Envío a Portugal". The total there matches the cart's total
  (shipping included).
- [ ] **Spanish site:** pick "Español" in the flag menu → menus, cart and
  product names ("Gorra Alas") are in Spanish and prices read "16,00 €".
- [ ] **Share preview:** paste a product link into WhatsApp → it shows the
  product photo and name.
- [ ] **Google Search Console:** submit `https://freak-minimalism.com/sitemap.xml`.
- [ ] **Security headers:** browse home, a product, customize and cart with the
  browser console open: no "Content Security Policy" errors.


## Tests after deploying "size and colour to Stripe" + free shipping

Need the live Stripe key, so check them on the live site:

- [ ] Buy any product: in the Stripe dashboard the payment's description reads
  like "1× Hoodie Fading Smile (M, Grey)" and the session metadata has
  `items` = `priceId:M:Grey::1`.
- [ ] A cart under 100 € shows "Faltam X € para portes grátis" and Stripe
  charges 5,50 € shipping.
- [ ] A cart of 100 € or more shows "Portes grátis" and Stripe's shipping
  line is 0 €.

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

Live tests:

- [ ] Customise a T-shirt with a front and a back design → cart → Stripe
  shows "King T-Shirt 150 g/m² personalizada" with its description, the
  right price (base + each embroidery), and `custom_1` in the metadata.
  Both files are in the bucket.
- [ ] Order 10 patches of 80 mm → 10 € each; 51 patches or a side over
  200 mm ends in the WhatsApp quote.
- [ ] A product made on a blank (e.g. Hoodie Velhote) offers XS–3XL, the
  hoodie colours and the thread colours; the Stripe description shows them.

## Turn on one-off pieces (you, in Stripe and Vercel)

One-off pieces since 5 Dec 2026: Brinco Pena, Espanta-Espíritos Médio,
Pulseira de Contas and Pintura «-» (`edition: "unique"` in `products.ts`).

Already set up (5 Dec 2026): Stripe webhook `we_1UjJ2rCTQhRcTCnZJxieAZUj`
→ `https://www.freak-minimalism.com/api/stripe/webhook`
(checkout.session.completed), and `STRIPE_WEBHOOK_SECRET` on Vercel
(Production). Signed events are accepted on the live site.

1. Test: buy a unique piece → its Stripe Product becomes archived, the piece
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

- [ ] Boné FM: the version with a white mesh is on sale without a photo. Add one.
- [ ] Products added by Freak Gest get no `photoColors`: if one has a `blank`, it
  offers every colour of it until `photoColors` is added.

## Returns, privacy and terms

The site has a short "Compra segura" page (`/safe-shopping`). The full legal
pages wait for the business details: draft in `docs/legal-pages-draft.md`.

## Tests after deploying the usability changes

- [ ] Personalizar: upload a real design and pay; the file is in the bucket and
  the Stripe payment shows it.
- [ ] Buy a hoodie without changing the thread colour: the Stripe description
  says "linha como na foto".

## Islands delivery time

The Delivery page says "Prazo em avaliação" (under assessment) for Madeira
and the Azores. Once you know the carrier's time, put it in
`deliveryPage.shippingOptions.islands.duration` in the three locale files.

