"use client";

import React from "react";
import { useTransition, useCallback } from "react";
import { useCart } from "@/contexts/CartContext";
import { Product, CartItem } from "@/types/types";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { resolveLang } from "@/libs/utils";
import Link from "next/link";
import { SHIPPING_EUR, formatPrice } from "@/lib/shop";

interface AddToCartProps {
  product: Product;
  selectedColor: string;
  selectedSize: string | null;
}

export const AddToCart = ({
  product,
  selectedColor,
  selectedSize,
}: AddToCartProps) => {
  const { t, i18n } = useTranslation();
  const { addToCart } = useCart();
  const [isPending, startTransition] = useTransition();

  const handleAddToCart = useCallback(() => {
    if (!selectedSize) {
      toast.error(t('products.no_size_message'));
      return;
    }

    const cartItem: CartItem = {
      _id: product._id,
      name: product.translations[resolveLang(i18n.language)].name,
      price: product.price,
      discountPrice: product.discountPrice,
      color: selectedColor,
      size: selectedSize,
      image: product.images[0],
      quantity: 1,
    };

    startTransition(() => {
      if (addToCart(cartItem)) {
        toast.success(t('cart.added_to_cart'), { duration: 1500 });
      } else {
        toast.error(t('cart.limit_reached'));
      }
    });
  }, [product, selectedColor, selectedSize, addToCart, t, i18n.language]);

  return (
    <div className="flex flex-col gap-3 p-5">
      <span className="text-sm text-[#A1A1A1]">
        {t('productDetails.color')}: {t(`colors.${selectedColor}`, { defaultValue: selectedColor })}
      </span>
      <button
        className="w-full px-4 py-3 font-semibold text-black bg-white rounded hover:bg-neutral-200 active:scale-[0.99] transition"
        onClick={handleAddToCart}
      >
        {isPending ? t('cart.adding_to_cart') : t('cart.add_to_cart')}
      </button>
      <Link href="/delivery" className="text-xs text-center text-[#A1A1A1] hover:text-white underline-offset-2 hover:underline">
        {t('productDetails.shippingNote', { price: formatPrice(SHIPPING_EUR, i18n.language) })}
      </Link>
    </div>
  );
}
