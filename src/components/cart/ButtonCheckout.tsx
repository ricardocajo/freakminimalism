"use client";

import { useCallback, useTransition } from "react";
import { Loader } from "../common/Loader";
import { toast } from "sonner";
import { CartItem, useCart } from "@/contexts/CartContext";
import { useTranslation } from "react-i18next";
import { getAccessToken } from "@/lib/freakCardAuth";

interface ButtonCheckoutProps {
  cartItems: CartItem[];
  promoCode?: string;
  /** Blocks checkout. */
  disabled?: boolean;
}

// Error codes the checkout route returns with a 4xx, each with its own message.
const KNOWN_ERRORS = ["invalid_promo", "too_many_units", "invalid_item", "empty_cart", "not_enough_stock", "not_released"];

export const ButtonCheckout = ({ cartItems, promoCode, disabled }: ButtonCheckoutProps) => {
  const [isPending, startTransition] = useTransition();
  const { t, i18n } = useTranslation();
  const { removeFromCart } = useCart();

  const handleCheckout = useCallback(async () => {
    try {
      // FREAK CARD login (if any): the route asks Supabase for the member's perks.
      const freakCardToken = (await getAccessToken()) ?? undefined;
      const res = await fetch("/api/stripe/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartItems, promoCode, freakCardToken, locale: i18n.language }),
      });
      if (!res.ok) {
        const { error, ids } = await res.json().catch(() => ({ error: undefined, ids: undefined }));
        if (error === "sold_out" && Array.isArray(ids)) {
          // Someone else bought the one-off piece: take it out of this cart.
          cartItems.filter((item) => ids.includes(item._id)).forEach(removeFromCart);
          toast.error(t("checkoutErrors.sold_out"));
          return;
        }
        if (KNOWN_ERRORS.includes(error)) {
          toast.error(t(`checkoutErrors.${error}`));
          return;
        }
        throw new Error(`Checkout failed (${res.status})`);
      }
      const { url, notice } = await res.json();
      if (!url) {
        throw new Error("Missing checkout URL");
      }
      if (notice === "promo_better" || notice === "member_better") {
        // Stripe takes one discount per order: say which one we used, then go.
        toast.info(t(`cartPage.freakCard.${notice}`));
        await new Promise((r) => setTimeout(r, 1800));
      }
      window.location.href = url;
    } catch (error) {
      console.error("Error creating checkout session:", error);
      toast.error(t("cartPage.checkoutError"));
    }
  }, [cartItems, promoCode, removeFromCart, t, i18n.language]);

  return (
    <button
      onClick={() => startTransition(handleCheckout)}
      disabled={isPending || disabled}
      className="w-full h-full bg-white text-black font-semibold py-3 px-6 hover:bg-neutral-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isPending ? <Loader height={20} width={20} /> : t("cartPage.checkout")}
    </button>
  );
};

export default ButtonCheckout;
