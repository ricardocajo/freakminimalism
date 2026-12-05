import type { FreakCardBenefits } from "@/lib/freakCardAuth";
import { shippingCentsFor } from "@/lib/shop";

export interface OrderPerks {
  embroideryCents: number;
  discountCents: number;
  shippingCents: number;
  /** The member's plan paid the shipping (it would not have been free anyway). */
  freeShipping: boolean;
}

/** What a FREAK CARD plan takes off an order. Shared: the cart shows it, the checkout charges it. */
export function orderPerks(
  benefits: FreakCardBenefits | null,
  order: { subtotalCents: number; smallEmbroideryCents: number; ships: boolean },
): OrderPerks {
  const embroideryCents = benefits?.free_embroidery_available ? order.smallEmbroideryCents : 0;
  const goodsCents = order.subtotalCents - embroideryCents;
  const baseShipping = order.ships ? shippingCentsFor(order.subtotalCents) : 0;
  const freeShipping = !!benefits?.free_shipping_available && baseShipping > 0;
  return {
    embroideryCents,
    discountCents: benefits?.discount_available ? Math.round((goodsCents * benefits.discount_pct) / 100) : 0,
    shippingCents: freeShipping ? 0 : baseShipping,
    freeShipping,
  };
}
