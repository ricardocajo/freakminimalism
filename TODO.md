# To do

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
