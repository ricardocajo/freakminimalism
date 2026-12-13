import type Stripe from "stripe";
import { products } from "@/data/products";
import { isCounted, isUnique } from "@/data/options";

// There is no database: Stripe is the record.
//
// One-off pieces sell once. When a unique piece is paid for, the storefront
// webhook archives its Stripe Product (and the price, when Stripe allows it),
// and writes the paying session id on the price. A piece is sold when either
// is inactive.
//
// Counted pieces (edition "stock") keep their units on the Stripe price, in
// metadata `stock`: JSON {"<colour>|<size>": units}. The store program (Freak
// Gest) writes it when it puts the piece on sale or changes the units; the
// webhook takes the paid units off (and keeps the sessions it already counted
// in metadata `stock_sessions`, so a retried event doesn't count twice). A
// colour/size missing from the map has 0 units. When nothing is left the
// product counts as sold, like a unique piece.

export const UNIQUE_PRODUCT_IDS = products.filter(isUnique).map((p) => p._id);
const UNIQUE_SET = new Set(UNIQUE_PRODUCT_IDS);

export const COUNTED_PRODUCT_IDS = products.filter(isCounted).map((p) => p._id);
const COUNTED_SET = new Set(COUNTED_PRODUCT_IDS);

export const isUniqueId = (priceId: string) => UNIQUE_SET.has(priceId);
export const isCountedId = (priceId: string) => COUNTED_SET.has(priceId);

export { stockKey } from "@/lib/stockKey";

export type Units = Record<string, number>;

/** Units from a price's metadata; anything unreadable counts as 0. */
export function parseUnits(metadata: Stripe.Metadata | null | undefined): Units {
  const out: Units = {};
  try {
    const raw = JSON.parse(metadata?.stock || "{}");
    if (raw && typeof raw === "object") {
      for (const [k, v] of Object.entries(raw)) {
        const n = Number(v);
        if (typeof k === "string" && Number.isInteger(n) && n > 0) out[k] = n;
      }
    }
  } catch {
    // leave empty: sold out until the shop writes it again
  }
  return out;
}

export async function isSold(stripe: Stripe, priceId: string): Promise<boolean> {
  const price = await stripe.prices.retrieve(priceId, { expand: ["product"] });
  const product = price.product as Stripe.Product | Stripe.DeletedProduct;
  return !price.active || product.deleted === true || !product.active;
}

/** Units left of a counted piece ({} when it is archived). */
export async function getUnits(stripe: Stripe, priceId: string): Promise<Units> {
  const price = await stripe.prices.retrieve(priceId, { expand: ["product"] });
  const product = price.product as Stripe.Product | Stripe.DeletedProduct;
  if (!price.active || product.deleted === true || !product.active) return {};
  return parseUnits(price.metadata);
}

/** Price ids listed in a session's items / items_2 … metadata (see the checkout route). */
export function priceIdsFromMetadata(metadata: Stripe.Metadata | null | undefined): string[] {
  return Array.from(new Set(itemsFromMetadata(metadata).map((i) => i.priceId)));
}

/** Every `priceId:size:color:thread:qty` entry of a session's items / items_2 … metadata. */
export function itemsFromMetadata(
  metadata: Stripe.Metadata | null | undefined,
): { priceId: string; size: string; color: string; quantity: number }[] {
  if (!metadata) return [];
  const keys = Object.keys(metadata)
    .filter((k) => /^items(_\d+)?$/.test(k))
    .sort((a, b) => Number(a.split("_")[1] || 1) - Number(b.split("_")[1] || 1));
  const out: { priceId: string; size: string; color: string; quantity: number }[] = [];
  for (const key of keys) {
    for (const entry of metadata[key].split(";")) {
      const [priceId, size = "", color = "", , qty = "1"] = entry.split(":");
      if (priceId) out.push({ priceId, size, color, quantity: Number(qty) || 1 });
    }
  }
  return out;
}
