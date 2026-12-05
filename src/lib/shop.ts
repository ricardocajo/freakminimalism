import { products } from "@/data/products";

/**
 * Shop rules shared by the checkout route and the pages that describe them
 * (cart, product page, delivery page), so what the customer reads always
 * matches what Stripe charges.
 */

/** Flat shipping rate, Portugal only (mainland, Madeira and the Azores). */
export const SHIPPING_CENTS = 550;
export const SHIPPING_EUR = SHIPPING_CENTS / 100;

/** Orders at or above this subtotal (before any promo code) ship free. */
export const FREE_SHIPPING_THRESHOLD_CENTS = 10_000;
export const FREE_SHIPPING_THRESHOLD_EUR = FREE_SHIPPING_THRESHOLD_CENTS / 100;

/** What shipping costs for a cart subtotal, in cents. */
export const shippingCentsFor = (subtotalCents: number) =>
  subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_CENTS;

/** Euros to cents without float drift (16.9 → 1690). */
export const toCents = (eur: number) => Math.round(eur * 100);

/** Internal end-to-end test products ship nothing. */
export const isTestOnlyCart = (priceIds: Iterable<string>) => {
  const ids = Array.from(priceIds);
  return (
    ids.length > 0 &&
    ids.every((id) => products.find((p) => p._id === id)?.categories.includes("test"))
  );
};

/** "16,00 €" in Portuguese and Spanish, "€16.00" in English. */
export const formatPrice = (eur: number, lang: string) =>
  new Intl.NumberFormat(lang.startsWith("en") ? "en-GB" : lang.startsWith("es") ? "es-ES" : "pt-PT", {
    style: "currency",
    currency: "EUR",
  }).format(eur);
