import Stripe from "stripe";
import { NextResponse } from "next/server";
import { isCountedId, isUniqueId, itemsFromMetadata, parseUnits, priceIdsFromMetadata, stockKey } from "@/lib/stock";

// Storefront webhook: marks one-off pieces as sold and takes paid units off
// counted pieces (edition "stock"). It is a separate Stripe
// endpoint from the FREAK CARD webhook (which awards points) and only listens
// to checkout.session.completed.
//
// Env: STRIPE_WEBHOOK_SECRET (the endpoint's signing secret, whsec_…).

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-08-27.basil",
});

export async function POST(request: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = request.headers.get("stripe-signature");
  if (!secret || !signature) {
    return NextResponse.json({ error: "not_configured" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, secret);
  } catch {
    return NextResponse.json({ error: "bad_signature" }, { status: 400 });
  }

  if (event.type !== "checkout.session.completed") {
    return NextResponse.json({ received: true });
  }
  const session = event.data.object;
  if (session.metadata?.source !== "freakminimalism" || session.payment_status !== "paid") {
    return NextResponse.json({ received: true });
  }

  const uniqueIds = priceIdsFromMetadata(session.metadata).filter(isUniqueId);
  const oversold: string[] = [];

  for (const priceId of uniqueIds) {
    const price = await stripe.prices.retrieve(priceId, { expand: ["product"] });
    const product = price.product as Stripe.Product;
    const soldTo = price.metadata.sold_session;

    // Already sold to someone else: two people reached Stripe's page before
    // either paid. Flag the order so the shop refunds it. (A retried event for
    // the same session is not a second sale.)
    if (soldTo && soldTo !== session.id) {
      oversold.push(priceId);
      continue;
    }
    if (soldTo === session.id) continue;

    await stripe.prices.update(priceId, { metadata: { sold_session: session.id } });
    await stripe.products.update(product.id, { active: false });
    // Stripe refuses to archive a product's default price; the archived
    // product is enough for the shop to treat it as sold.
    await stripe.prices.update(priceId, { active: false }).catch(() => undefined);
  }

  // Counted pieces: take the paid units off the price's `stock` metadata.
  const paid = new Map<string, Map<string, number>>();
  for (const item of itemsFromMetadata(session.metadata)) {
    if (!isCountedId(item.priceId)) continue;
    const perVariant = paid.get(item.priceId) ?? new Map<string, number>();
    const k = stockKey(item.color, item.size);
    perVariant.set(k, (perVariant.get(k) || 0) + item.quantity);
    paid.set(item.priceId, perVariant);
  }
  for (const [priceId, perVariant] of paid) {
    const price = await stripe.prices.retrieve(priceId);
    // A retried event for a session already counted changes nothing.
    const done = (price.metadata.stock_sessions || "").split(",").filter(Boolean);
    if (done.includes(session.id)) continue;
    const units = parseUnits(price.metadata);
    let short = false;
    for (const [k, qty] of perVariant) {
      const left = (units[k] || 0) - qty;
      if (left < 0) short = true;
      if (left > 0) units[k] = left;
      else delete units[k];
    }
    if (short) oversold.push(priceId);
    // stock_sessions keeps the last few sessions only (metadata values hold 500 characters).
    const recent = [...done, session.id].slice(-6).join(",");
    await stripe.prices.update(priceId, { metadata: { stock: JSON.stringify(units), stock_sessions: recent } });
  }

  if (oversold.length > 0) {
    await stripe.checkout.sessions.update(session.id, {
      metadata: { ...session.metadata, oversold: oversold.join(",") },
    });
    console.error("Piece sold beyond what was left, refund needed:", session.id, oversold);
  }

  return NextResponse.json({ received: true });
}
