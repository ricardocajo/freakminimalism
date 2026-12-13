"use client";

import { useCallback, useTransition } from "react";
import { Loader } from "../common/Loader";
import { toast } from "sonner";
import { CartItem, useCart } from "@/contexts/CartContext";
import { useTranslation } from "react-i18next";

interface ButtonCheckoutProps {
  cartItems: CartItem[];
  promoCode?: string;
  freakCardEmail?: string;
  freakCardUserId?: string;
  /** Blocks checkout, e.g. while the FREAK CARD email is invalid. */
  disabled?: boolean;
}

// Error codes the checkout route returns with a 4xx, each with its own message.
const KNOWN_ERRORS = ["invalid_promo", "too_many_units", "invalid_item", "empty_cart", "not_enough_stock"];

export const ButtonCheckout = ({ cartItems, promoCode, freakCardEmail, freakCardUserId, disabled }: ButtonCheckoutProps) => {
  const [isPending, startTransition] = useTransition();
  const { t, i18n } = useTranslation();
  const { removeFromCart } = useCart();

  const handleCheckout = useCallback(async () => {
    try {
      const res = await fetch("/api/stripe/checkout_sessions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cartItems, promoCode, freakCardEmail, freakCardUserId, locale: i18n.language }),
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
      const { url } = await res.json();
      if (!url) {
        throw new Error("Missing checkout URL");
      }
      window.location.href = url;
    } catch (error) {
      console.error("Error creating checkout session:", error);
      toast.error(t("cartPage.checkoutError"));
    }
  }, [cartItems, promoCode, freakCardEmail, freakCardUserId, removeFromCart, t, i18n.language]);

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
