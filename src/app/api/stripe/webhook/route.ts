import Stripe from "stripe";
import { NextResponse } from "next/server";
import { isUniqueId, priceIdsFromMetadata } from "@/lib/stock";

// Storefront webhook: marks one-off pieces as sold. It is a separate Stripe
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

  if (oversold.length > 0) {
    await stripe.checkout.sessions.update(session.id, {
      metadata: { ...session.metadata, oversold: oversold.join(",") },
    });
    console.error("Unique piece sold twice, refund needed:", session.id, oversold);
  }

  return NextResponse.json({ received: true });
}
