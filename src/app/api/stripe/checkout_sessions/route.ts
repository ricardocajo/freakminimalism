import Stripe from 'stripe';
import { NextResponse } from 'next/server';
import { products } from '@/data/products';
import { isValidEmail } from '@/lib/email';
import { isTestOnlyCart, shippingCentsFor, toCents } from '@/lib/shop';
import { isUnique, isValidChoice } from '@/data/options';
import type { Product } from '@/types/types';
import { getUnits, isCountedId, isSold, isUniqueId, stockKey } from '@/lib/stock';
import { MAX_CUSTOM_GARMENTS, MAX_PATCHES, priceCustom } from '@/app/customize/pricing';
import { validateCustomSpec } from '@/app/customize/validate';
import { customDescription, customName, designPaths } from '@/app/customize/describe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2025-08-27.basil',
});

// A trailing slash on NEXT_PUBLIC_SITE_URL would produce `…com//success`, which
// only works because the host happens to 308 it back. Normalise here so the
// redirect is correct whatever shape the env var is configured in.
const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/+$/, '');

// Server-side whitelist of valid Stripe price IDs sourced from the static catalog.
// Prevents a manipulated client from swapping in arbitrary prices on this account.
const PRODUCTS_BY_ID = new Map(products.map((p) => [p._id, p]));

// FREAK CARD user ids are Postgres uuids — anything else is discarded rather than
// forwarded to Stripe, so a tampered cookie can't inject arbitrary metadata.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_LINE_ITEMS = 50;
// Same limit as MAX_PER_PRODUCT in CartContext: units per product, all variants together.
const MAX_QUANTITY_PER_ITEM = 20;

// Stripe allows 50 metadata keys; each customised line uses two.
const MAX_CUSTOM_LINES = 10;

interface CustomLine {
  name: string;
  description: string;
  unitCents: number;
  quantity: number;
  paths: string[];
  notes?: string;
}

interface IncomingCartItem {
  _id: unknown;
  quantity: unknown;
  custom?: unknown;
  color?: unknown;
  size?: unknown;
  threadColor?: unknown;
}

interface Variant {
  product: Product;
  color: string;
  size: string;
  threadColor?: string;
  quantity: number;
}

// Stripe metadata values hold at most 500 characters, so the variant list is
// split over items, items_2, items_3… Each entry: priceId:size:color:thread:qty.
const METADATA_VALUE_MAX = 500;
const clean = (v: string) => v.replace(/[:;]/g, ' ');

function variantMetadata(variants: Variant[]): Record<string, string> {
  const out: Record<string, string> = {};
  let key = 1;
  let current = '';
  for (const v of variants) {
    const entry = [v.product._id, clean(v.size), clean(v.color), clean(v.threadColor ?? ''), v.quantity].join(':');
    if (current && current.length + 1 + entry.length > METADATA_VALUE_MAX) {
      out[key === 1 ? 'items' : `items_${key}`] = current;
      key += 1;
      current = '';
    }
    current = current ? `${current};${entry}` : entry;
  }
  if (current) out[key === 1 ? 'items' : `items_${key}`] = current;
  return out;
}

// Readable order summary on the payment in the Stripe dashboard:
// "2× Boné Preto (Tamanho Único, Black); 1× T-shirt X (M, White, linha Dourado)".
const variantSummary = (variants: Variant[]) =>
  variants
    .map((v) => {
      const thread = v.threadColor ? [`linha ${v.threadColor}`] : v.product.threadColors ? ['linha como na foto'] : [];
      const parts = [v.size, v.color, ...thread];
      return `${v.quantity}× ${v.product.translations.pt.name} (${parts.join(', ')})`;
    })
    .join('; ')
    .slice(0, 1000);

export async function POST(request: Request) {
  try {
    const { cartItems, promoCode, freakCardEmail, freakCardUserId, locale } = await request.json();
    // Stripe's page, its shipping label and the receipt follow the language
    // the customer was browsing in.
    const lang = typeof locale === 'string' ? locale.toLowerCase().slice(0, 2) : 'pt';
    const stripeLocale = lang === 'en' ? 'en-GB' : lang === 'es' ? 'es' : 'pt';
    const shippingLabel = lang === 'en' ? 'Shipping (Portugal)' : lang === 'es' ? 'Envío a Portugal' : 'Envio para Portugal';
    const freeShippingLabel = lang === 'en' ? 'Free shipping (Portugal)' : lang === 'es' ? 'Envío gratuito a Portugal' : 'Portes grátis para Portugal';

    if (!Array.isArray(cartItems) || cartItems.length === 0) {
      return NextResponse.json({ error: 'empty_cart' }, { status: 400 });
    }
    if (cartItems.length > MAX_LINE_ITEMS) {
      return NextResponse.json({ error: 'too_many_items' }, { status: 400 });
    }

    // One entry per variant (product + colour + size + thread), each checked
    // against what the product can actually be bought in.
    const variants = new Map<string, Variant>();
    const unitsPerProduct = new Map<string, number>();
    const customLines: CustomLine[] = [];
    for (const raw of cartItems as IncomingCartItem[]) {
      // Pieces built on the Personalizar page: re-checked and re-priced here.
      if (typeof raw._id === 'string' && raw._id.startsWith('custom:')) {
        const spec = validateCustomSpec(raw.custom, { requireDesigns: true });
        const qty = Number(raw.quantity);
        const max = spec?.kind === 'patch' ? MAX_PATCHES : MAX_CUSTOM_GARMENTS;
        if (!spec || customLines.length >= MAX_CUSTOM_LINES) {
          return NextResponse.json({ error: 'invalid_item' }, { status: 400 });
        }
        if (!Number.isInteger(qty) || qty < 1 || qty > max) {
          return NextResponse.json({ error: 'invalid_quantity' }, { status: 400 });
        }
        const price = priceCustom(spec, qty);
        if (!price) return NextResponse.json({ error: 'invalid_item' }, { status: 400 });
        customLines.push({
          name: customName(spec),
          description: customDescription(spec),
          unitCents: price.unitCents,
          quantity: qty,
          paths: designPaths(spec),
          notes: spec.notes,
        });
        continue;
      }
      const product = typeof raw._id === 'string' ? PRODUCTS_BY_ID.get(raw._id) : undefined;
      if (!product || !isValidChoice(product, raw)) {
        return NextResponse.json({ error: 'invalid_item' }, { status: 400 });
      }
      const qty = Number(raw.quantity);
      if (!Number.isInteger(qty) || qty < 1 || qty > MAX_QUANTITY_PER_ITEM) {
        return NextResponse.json({ error: 'invalid_quantity' }, { status: 400 });
      }
      const color = raw.color as string;
      const size = raw.size as string;
      const threadColor = typeof raw.threadColor === 'string' ? raw.threadColor : undefined;
      const key = [product._id, color, size, threadColor ?? ''].join('|');
      const existing = variants.get(key);
      if (existing) existing.quantity += qty;
      else variants.set(key, { product, color, size, threadColor, quantity: qty });
      unitsPerProduct.set(product._id, (unitsPerProduct.get(product._id) || 0) + qty);
    }
    // The cap counts every variant of a product together (the cart does the same).
    // A one-off piece can only be bought once.
    for (const [id, qty] of unitsPerProduct) {
      const max = isUnique(PRODUCTS_BY_ID.get(id)!) ? 1 : MAX_QUANTITY_PER_ITEM;
      if (qty > max) {
        return NextResponse.json({ error: 'too_many_units' }, { status: 400 });
      }
    }

    // One-off and counted pieces: refuse any that has already sold, and keep the
    // payment page open only 30 minutes (Stripe's minimum) so two buyers rarely overlap.
    const uniqueInCart = Array.from(unitsPerProduct.keys()).filter(isUniqueId);
    if (uniqueInCart.length > 0) {
      const soldFlags = await Promise.all(uniqueInCart.map((id) => isSold(stripe, id)));
      const sold = uniqueInCart.filter((_, i) => soldFlags[i]);
      if (sold.length > 0) {
        return NextResponse.json({ error: 'sold_out', ids: sold }, { status: 409 });
      }
    }
    // Counted pieces: refuse a colour/size asked for in more units than are left.
    const countedInCart = Array.from(unitsPerProduct.keys()).filter(isCountedId);
    if (countedInCart.length > 0) {
      const left = new Map(
        await Promise.all(countedInCart.map(async (id) => [id, await getUnits(stripe, id)] as const)),
      );
      const asked = new Map<string, number>();
      for (const v of variants.values()) {
        if (!isCountedId(v.product._id)) continue;
        const k = v.product._id + '\n' + stockKey(v.color, v.size);
        asked.set(k, (asked.get(k) || 0) + v.quantity);
      }
      const short = new Set<string>();
      for (const [k, qty] of asked) {
        const [id, variant] = k.split('\n');
        if ((left.get(id)?.[variant] ?? 0) < qty) short.add(id);
      }
      if (short.size > 0) {
        return NextResponse.json({ error: 'not_enough_stock', ids: Array.from(short) }, { status: 409 });
      }
    }
    const holdsStock = uniqueInCart.length > 0 || countedInCart.length > 0;
    const expiry = holdsStock ? { expires_at: Math.floor(Date.now() / 1000) + 30 * 60 + 60 } : {};

    // Stripe gets one line per price; the colour/size/thread of each unit goes
    // in the session metadata and the payment description, where the shop sees it.
    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = [
      ...Array.from(unitsPerProduct, ([priceId, quantity]) => ({ price: priceId, quantity })),
      // Customised pieces have no Stripe price: name and description carry
      // what the shop has to make, on the order and on the receipt.
      ...customLines.map((c) => ({
        quantity: c.quantity,
        price_data: {
          currency: 'eur',
          unit_amount: c.unitCents,
          product_data: { name: c.name, description: c.description.slice(0, 500) },
        },
      })),
    ];
    const variantList = Array.from(variants.values());
    const subtotalCents =
      variantList.reduce((sum, v) => sum + toCents(v.product.discountPrice ?? v.product.price) * v.quantity, 0) +
      customLines.reduce((sum, c) => sum + c.unitCents * c.quantity, 0);

    // custom_N: what to make and where the design files are (Supabase Storage,
    // bucket customize-designs); custom_N_notes: the customer's notes.
    const customMetadata: Record<string, string> = {};
    customLines.forEach((c, i) => {
      customMetadata[`custom_${i + 1}`] = [`${c.quantity}× ${c.name}`, c.description, ...c.paths].join(' | ').slice(0, 500);
      if (c.notes) customMetadata[`custom_${i + 1}_notes`] = c.notes.slice(0, 500);
    });
    const summary = [
      variantSummary(variantList),
      ...customLines.map((c) => `${c.quantity}× ${c.name} (${c.description})`),
    ]
      .filter(Boolean)
      .join('; ')
      .slice(0, 1000);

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

    // Free from FREE_SHIPPING_THRESHOLD_CENTS, counted before any promo code
    // (Stripe applies the code after the session is built).
    const shippingCents = shippingCentsFor(subtotalCents);

    // Internal end-to-end test products ship nothing, so charging the €5.50 PT
    // shipping rate on them would make a €0.50 test cost €6.00. Only skip it
    // when the cart is *exclusively* test items — a mixed cart still ships.

    const shipping: Pick<
      Stripe.Checkout.SessionCreateParams,
      'shipping_address_collection' | 'shipping_options'
    > = customLines.length === 0 && isTestOnlyCart(unitsPerProduct.keys())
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
                  amount: shippingCents,
                  currency: 'eur',
                },
                display_name: shippingCents === 0 ? freeShippingLabel : shippingLabel,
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
        ...expiry,
        ...promotion,
        ...(email ? { customer_email: email } : {}),
        billing_address_collection: 'required',
        ...shipping,
        payment_intent_data: { description: summary },
        // Metadata flows through to the webhook so the loyalty side knows this came
        // from the storefront (vs. a subscription invoice on the FREAK CARD site).
        metadata: {
          source: 'freakminimalism',
          ...(email ? { freak_card_email: email } : {}),
          ...(memberId ? { freak_user_id: memberId } : {}),
          ...variantMetadata(variantList),
          ...customMetadata,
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
