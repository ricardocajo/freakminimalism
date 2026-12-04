import { products } from "@/data/products";

/**
 * Shop rules shared by the checkout route and the pages that describe them
 * (cart, product page, delivery page), so what the customer reads always
 * matches what Stripe charges.
 */

/** Flat shipping rate, Portugal only (mainland, Madeira and the Azores). */
export const SHIPPING_CENTS = 550;
export const SHIPPING_EUR = SHIPPING_CENTS / 100;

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
