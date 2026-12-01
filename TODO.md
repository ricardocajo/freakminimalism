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

## Later

- Rate limit `/api/stripe/checkout_sessions` (Vercel Firewall rule).
- Content-Security-Policy header (needs tuning for Stripe and Vercel scripts).
- Upgrade i18next to v27 (moderate advisory; doesn't apply to bundled translations).
- Remaining lint errors (React 19 "setState in effect" rules).
