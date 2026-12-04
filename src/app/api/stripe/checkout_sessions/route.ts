import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import { products } from '@/data/products';
import { isValidEmail } from '@/lib/email';
import { SHIPPING_CENTS, isTestOnlyCart } from '@/lib/shop';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

// A trailing slash on NEXT_PUBLIC_SITE_URL would produce `…com//success`, which
// only works because the host happens to 308 it back. Normalise here so the
// redirect is correct whatever shape the env var is configured in.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/+$/, '');

// Server-side whitelist of valid Stripe price IDs sourced from the static catalog.
// Prevents a manipulated client from swapping in arbitrary prices on this account.
const VALID_PRICE_IDS = new Set(products.map(p => p._id));

// FREAK CARD user ids are Postgres uuids — anything else is discarded rather than
// forwarded to Stripe, so a tampered cookie can't inject arbitrary metadata.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_LINE_ITEMS = 50;
// Same limit as MAX_PER_PRODUCT in CartContext: units per product, all variants together.
const MAX_QUANTITY_PER_ITEM = 20;

interface IncomingCartItem {
  _id: unknown;
  quantity: unknown;
}

export async function POST(request: Request) {
  try {
    const { cartItems, promoCode, freakCardEmail, freakCardUserId, locale } = await request.json();
    // Stripe's page, its shipping label and the receipt follow the language
    // the customer was browsing in.
    const lang = typeof locale === 'string' ? locale.toLowerCase().slice(0, 2) : 'pt';
    const stripeLocale = lang === 'en' ? 'en-GB' : lang === 'es' ? 'es' : 'pt';
    const shippingLabel = lang === 'en' ? 'Shipping (Portugal)' : lang === 'es' ? 'Envío a Portugal' : 'Envio para Portugal';

    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return NextResponse.json({ error: 'empty_cart' }, { status: 400 });
    }
    if (cartItems.length > MAX_LINE_ITEMS) {
      return NextResponse.json({ error: 'too_many_items' }, { status: 400 });
    }

    // Aggregate quantities for any duplicate price IDs the client sent
    const aggregated = new Map<string, number>();
    for (const raw of cartItems as IncomingCartItem[]) {
      if (typeof raw._id !== 'string' || !VALID_PRICE_IDS.has(raw._id)) {
        return NextResponse.json({ error: 'invalid_item' }, { status: 400 });
      }
      const qty = Number(raw.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QUANTITY_PER_ITEM) {
        return NextResponse.json({ error: 'invalid_quantity' }, { status: 400 });
      }
      aggregated.set(raw._id, (aggregated.get(raw._id) || 0) + qty);
    }
    // The cap counts every variant of a product together (the cart does the same).
    for (const qty of aggregated.values()) {
      if (qty > MAX_QUANTITY_PER_ITEM) {
        return NextResponse.json({ error: 'too_many_units' }, { status: 400 });
      }
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = Array.from(aggregated, ([priceId, quantity]) => ({
      price: priceId,
      quantity,
    }));

    // A code typed in the cart is resolved here. If it doesn't exist or has
    // expired, stop and say so: carrying on would charge full price without
    // the customer noticing. With no code typed, Stripe's own "Add promotion
    // code" field is offered on the payment page instead (Stripe allows only
    // one of the two per session).
    let discounts: Stripe.Checkout.SessionCreateParams.Discount[] | undefined;
    if (typeof promoCode === 'string' && promoCode.length > 0) {
      const promoList = await stripe.promotionCodes.list({ code: promoCode, active: true, limit: 1 });
      const found = promoList.data[0];
      if (!found) {
        return NextResponse.json({ error: 'invalid_promo' }, { status: 400 });
      }
      discounts = [{ promotion_code: found.id }];
    }
    const promotion: Pick<Stripe.Checkout.SessionCreateParams, 'discounts' | 'allow_promotion_codes'> =
      discounts ? { discounts } : { allow_promotion_codes: true };

    // Optional FREAK CARD email — if the customer enters one, we pre-fill the Stripe
    // checkout email so the loyalty webhook can match the purchase to their account.
    // The cart blocks invalid emails; anything that still fails the check is dropped.
    const cleanedEmail = typeof freakCardEmail === 'string' ? freakCardEmail.trim().toLowerCase() : '';
    const trimmedEmail = isValidEmail(cleanedEmail) ? cleanedEmail : undefined;

    // When the shopper is signed in on the FREAK CARD app, the cart forwards their
    // user id. Matching on the id instead of the email makes attribution immune to
    // typos and to checking out with a different Stripe email.
    const memberId =
      typeof freakCardUserId === 'string' && UUID_RE.test(freakCardUserId)
        ? freakCardUserId.toLowerCase()
        : undefined;

    // Internal end-to-end test products ship nothing, so charging the €5.50 PT
    // shipping rate on them would make a €0.50 test cost €6.00. Only skip it
    // when the cart is *exclusively* test items — a mixed cart still ships.

    const shipping: Pick<
      Stripe.Checkout.SessionCreateParams,
      'shipping_address_collection' | 'shipping_options'
    > = isTestOnlyCart(aggregated.keys())
      ? {}
      : {
          shipping_address_collection: {
            allowed_countries: ['PT'],
          },
          shipping_options: [
            {
              shipping_rate_data: {
                type: 'fixed_amount',
                fixed_amount: {
                  amount: SHIPPING_CENTS,
                  currency: 'eur',
                },
                display_name: shippingLabel,
              },
            },
          ],
        };

    const createSession = (email: string | undefined) =>
      stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: lineItems,
        mode: 'payment',
        locale: stripeLocale,
        ...promotion,
        ...(email ? { customer_email: email } : {}),
        billing_address_collection: 'required',
        ...shipping,
        // Metadata flows through to the webhook so the loyalty side knows this came
        // from the storefront (vs. a subscription invoice on the FREAK CARD site).
        metadata: {
          source: 'freakminimalism',
          ...(email ? { freak_card_email: email } : {}),
          ...(memberId ? { freak_user_id: memberId } : {}),
        },
        success_url: `${siteUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${siteUrl}/cart`,
      });

    let session: Stripe.Checkout.Session;
    try {
      session = await createSession(trimmedEmail);
    } catch (err) {
      if (!(err instanceof Stripe.errors.StripeInvalidRequestError)) throw err;
      // The loyalty email is optional: if Stripe still refuses it, let the
      // customer pay anyway. Stripe then asks for their email on its own page,
      // and the webhook matches points on that one.
      if (trimmedEmail && err.param === 'customer_email') {
        session = await createSession(undefined);
      } else if (err.param?.startsWith('discounts')) {
        // e.g. a code limited to first orders or with a minimum amount.
        return NextResponse.json({ error: 'invalid_promo' }, { status: 400 });
      } else {
        throw err;
      }
    }

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Stripe checkout session error:', error);
    return NextResponse.json(
      { error: 'checkout_failed' },
      { status: 500 }
    );
  }
}
