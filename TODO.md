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
- [ ] **Security headers:** browse home, a product, customize and cart with the
  browser console open: no "Content Security Policy" errors.


## Send size and colour to Stripe

The checkout route groups cart lines by price ID only
(`src/app/api/stripe/checkout_sessions/route.ts`), so the chosen size and
colour never reach Stripe: not on the order, the receipt, or the FREAK CARD
webhook. Every product has a single size/colour today, so nothing is lost yet,
but the first product sold in S/M/L will arrive without the size.

- Send `color` and `size` with each cart item; check them against the
  product's `sizes`/`colors` on the server.
- Keep one Stripe line per variant (don't merge by price ID).
- Put the variant where the shop will see it: line-item `metadata` or a
  compact `metadata.items` on the session (`priceId:size:color:qty`, under
  500 characters).
- Do this before adding any product with more than one size or colour.

## Rate limit the checkout endpoint (you, in the Vercel dashboard)

Anyone can call `/api/stripe/checkout_sessions` in a loop: it creates real
Checkout Sessions on the live Stripe account and lets a script guess promo
codes. Vercel's firewall can cap it without code changes.

1. Vercel dashboard → the freakminimalism project → **Firewall** → **Rules** → **Add rule**.
2. Name: `Checkout rate limit`.
3. If: **Request Path** **equals** `/api/stripe/checkout_sessions`.
4. Then: **Rate Limit** — fixed window, **10 requests per 60 seconds**, keyed by **IP**.
   Action when exceeded: **Deny** (429).
5. Save, then **Publish** the firewall changes.

10 a minute is far above what a real customer needs (one click per checkout,
plus a few retries after a wrong promo code). Rate-limit rules are available on
the free plan with a limited number of rules; if the option is missing, check
the plan's firewall limits.

## Later

- Upgrade i18next to v27 (moderate advisory; doesn't apply to bundled translations).
- Remaining lint errors (React 19 "setState in effect" rules).
