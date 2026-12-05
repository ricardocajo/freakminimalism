#!/usr/bin/env node
/**
 * Puts a sold one-off piece back on sale (e.g. the order was cancelled or
 * refunded): reactivates its Stripe Product and Price and clears the
 * sold_session marker written by the storefront webhook.
 *
 *   node --env-file-if-exists=.env.local scripts/stripe-restock.mjs <priceId>
 *
 * The shop shows it again within a minute (the /api/stock cache).
 */
import Stripe from 'stripe';

const priceId = process.argv[2];
if (!priceId?.startsWith('price_')) {
  console.error('Usage: stripe-restock.mjs <priceId>');
  process.exit(1);
}
const key = process.env.STRIPE_SECRET_KEY;
if (!key) {
  console.error('STRIPE_SECRET_KEY is not set (put it in .env.local).');
  process.exit(1);
}
const stripe = new Stripe(key);
console.log(key.includes('_live_') ? '*** LIVE MODE ***' : '--- test mode ---');

const price = await stripe.prices.retrieve(priceId);
const productId = typeof price.product === 'string' ? price.product : price.product.id;
await stripe.products.update(productId, { active: true });
await stripe.prices.update(priceId, { active: true, metadata: { sold_session: '' } });
console.log(`Back on sale: ${priceId} (product ${productId}).`);
