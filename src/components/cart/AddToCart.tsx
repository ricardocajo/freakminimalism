"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useCart } from "@/contexts/CartContext";
import { photoFor } from "@/data/options";
import { FREE_SHIPPING_THRESHOLD_EUR, SHIPPING_EUR, formatPrice } from "@/lib/shop";
import { resolveLang } from "@/libs/utils";
import type { CartItem, Product } from "@/types/types";

export type MissingChoice = "size" | "color";

interface AddToCartProps {
  product: Product;
  selectedColor: string | null;
  selectedSize: string | null;
  /** Null keeps the thread colours of the photo. */
  selectedThread: string | null;
  /** Called instead of adding when the customer still has to choose something. */
  onMissing: (choice: MissingChoice) => void;
}

export const AddToCart = ({ product, selectedColor, selectedSize, selectedThread, onMissing }: AddToCartProps) => {
  const { t, i18n } = useTranslation();
  const { addToCart } = useCart();
  const router = useRouter();

  const handleAddToCart = () => {
    if (!selectedSize) return onMissing("size");
    if (!selectedColor) return onMissing("color");

    const cartItem: CartItem = {
      _id: product._id,
      name: product.translations[resolveLang(i18n.language)].name,
      price: product.price,
      discountPrice: product.discountPrice,
      color: selectedColor,
      size: selectedSize,
      ...(selectedThread ? { threadColor: selectedThread } : {}),
      image: photoFor(product, selectedColor),
      quantity: 1,
    };
    if (!addToCart(cartItem)) {
      toast.error(t("cart.limit_reached"));
      return;
    }
    toast.success(t("cart.added_to_cart"), {
      duration: 6000,
      action: { label: t("customize.viewCart"), onClick: () => router.push("/cart") },
    });
  };

  return (
    <div className="flex flex-col gap-3 p-5">
      <button
        type="button"
        className="w-full px-4 py-3 font-semibold text-black bg-white rounded hover:bg-neutral-200 active:scale-[0.99] transition"
        onClick={handleAddToCart}
      >
        {t("cart.add_to_cart")}
      </button>
      <Link href="/delivery" className="text-xs text-center text-[#A1A1A1] hover:text-white underline-offset-2 hover:underline">
        {t("productDetails.shippingNote", {
          price: formatPrice(SHIPPING_EUR, i18n.language),
          threshold: formatPrice(FREE_SHIPPING_THRESHOLD_EUR, i18n.language).replace(/[.,]00/, ""),
        })}
      </Link>
    </div>
  );
};
