"use client";

import React from "react";
import { useTransition, useCallback } from "react";
import { useCart } from "@/contexts/CartContext";
import { Product, CartItem } from "@/types/types";
import { toast } from "sonner";
import { useTranslation } from "react-i18next";
import { resolveLang } from "@/libs/utils";
import Link from "next/link";
import { FREE_SHIPPING_THRESHOLD_EUR, SHIPPING_EUR, formatPrice } from "@/lib/shop";
import { colorName, type ProductOptions } from "@/data/options";

interface AddToCartProps {
  product: Product;
  options: ProductOptions;
  selectedColor: string | null;
  selectedSize: string | null;
  selectedThread: string | null;
}

export const AddToCart = ({
  product,
  options,
  selectedColor,
  selectedSize,
  selectedThread,
}: AddToCartProps) => {
  const { t, i18n } = useTranslation();
  const { addToCart } = useCart();
  const [isPending, startTransition] = useTransition();
  const needsThread = options.threadColors.length > 0;
  const ready = !!selectedSize && !!selectedColor && (!needsThread || !!selectedThread);

  const handleAddToCart = useCallback(() => {
    if (!selectedSize) {
      toast.error(t('products.no_size_message'));
      return;
    }
    if (!selectedColor) {
      toast.error(t('products.no_color_message'));
      return;
    }
    if (needsThread && !selectedThread) {
      toast.error(t('products.no_thread_message'));
      return;
    }

    const cartItem: CartItem = {
      _id: product._id,
      name: product.translations[resolveLang(i18n.language)].name,
      price: product.price,
      discountPrice: product.discountPrice,
      color: selectedColor,
      size: selectedSize,
      ...(needsThread && selectedThread ? { threadColor: selectedThread } : {}),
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
  }, [product, selectedColor, selectedSize, selectedThread, needsThread, addToCart, t, i18n.language]);

  const lang = resolveLang(i18n.language);
  const colorLabel = selectedColor
    ? colorName(options.colors.find((c) => c.id === selectedColor), selectedColor, lang, t)
    : t('productDetails.chooseColor');

  return (
    <div className="flex flex-col gap-3 p-5">
      <span className="text-sm text-[#A1A1A1]">
        {t('productDetails.color')}: {colorLabel}
      </span>
      <button
        className="w-full px-4 py-3 font-semibold text-black bg-white rounded hover:bg-neutral-200 active:scale-[0.99] transition aria-disabled:opacity-50"
        aria-disabled={!ready}
        onClick={handleAddToCart}
      >
        {isPending ? t('cart.adding_to_cart') : t('cart.add_to_cart')}
      </button>
      <Link href="/delivery" className="text-xs text-center text-[#A1A1A1] hover:text-white underline-offset-2 hover:underline">
        {t('productDetails.shippingNote', {
          price: formatPrice(SHIPPING_EUR, i18n.language),
          threshold: formatPrice(FREE_SHIPPING_THRESHOLD_EUR, i18n.language).replace(/[.,]00/, ''),
        })}
      </Link>
    </div>
  );
}
