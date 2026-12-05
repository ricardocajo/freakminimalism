# To do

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

## Write product descriptions

Every product's `description`, `composition` and `care` is empty in
`src/data/products.ts` (`pt`, `en` and `es`). Filling them in would do more for
Google and for shoppers than anything else on this list: product pages
currently have no text besides the name and price, so search engines have
nothing to index and shoppers can't see what a piece is made of or how to wash
it.

- `description`: a sentence or two on the piece (design, embroidery, fit).
  It also becomes the page's Google description and its product data.
- `composition`: e.g. "100% algodão orgânico" / "100% organic cotton" /
  "100% algodón orgánico".
- `care`: washing instructions.
- The product page already shows each one as soon as it's filled in, and
  hides it while empty.

## Islands delivery time

The Delivery page says Madeira and the Azores "may take a few days longer
than the mainland" because there was no real figure. Once you know the
carrier's time, put it in `deliveryPage.shippingOptions.islands.duration` in
the three locale files.
