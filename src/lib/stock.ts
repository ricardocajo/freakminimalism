import type Stripe from "stripe";
import { products } from "@/data/products";
import { isUnique } from "@/data/options";

// One-off pieces sell once. There is no database: Stripe is the record. When
// a unique piece is paid for, the storefront webhook archives its Stripe
// Product (and the price, when Stripe allows it), and writes the paying
// session id on the price. A piece is sold when either is inactive.

export const UNIQUE_PRODUCT_IDS = products.filter(isUnique).map((p) => p._id);
const UNIQUE_SET = new Set(UNIQUE_PRODUCT_IDS);

export const isUniqueId = (priceId: string) => UNIQUE_SET.has(priceId);

export async function isSold(stripe: Stripe, priceId: string): Promise<boolean> {
  const price = await stripe.prices.retrieve(priceId, { expand: ["product"] });
  const product = price.product as Stripe.Product | Stripe.DeletedProduct;
  return !price.active || product.deleted === true || !product.active;
}

/** Price ids listed in a session's items / items_2 … metadata (see the checkout route). */
export function priceIdsFromMetadata(metadata: Stripe.Metadata | null | undefined): string[] {
  if (!metadata) return [];
  const ids = new Set<string>();
  for (const [key, value] of Object.entries(metadata)) {
    if (!/^items(_\d+)?$/.test(key)) continue;
    for (const entry of value.split(";")) {
      const id = entry.split(":")[0];
      if (id) ids.add(id);
    }
  }
  return Array.from(ids);
}
