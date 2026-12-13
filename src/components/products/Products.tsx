"use client";

import Link from "next/link";
import { CustomizeBanner } from "@/components/common/CustomizeBanner";
import { Images } from "./Images";
import { Product } from "@/types/types";
import { useTranslation } from "react-i18next";
import { resolveLang } from "@/libs/utils";
import { formatPrice } from "@/lib/shop";
import { isCounted, isUnique } from "@/data/options";
import { useSoldOut } from "@/lib/useSoldOut";

interface ProductsProps {
  products: Product[];
  extraClassname?: string;
}

export const Products = ({ products, extraClassname = "" }: ProductsProps) => {
  const { t, i18n } = useTranslation();
  const language = resolveLang(i18n.language);
  const sold = useSoldOut();
  const showCustomization =
    extraClassname.startsWith("category-") || extraClassname === "";

  const gridClassname = [
    "grid gap-x-3 gap-y-5 sm:gap-x-3.5 sm:gap-y-9",
    !extraClassname.endsWith("-mobile") && "grid-cols-2",
    extraClassname === "colums-mobile" && "grid-cols-auto-fill-110",
    extraClassname === "cart-ord-mobile" && "grid-cols-1",
    "sm:grid-cols-auto-fill-250",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-6 mt-4">
      {showCustomization && <CustomizeBanner />}
      <div className={gridClassname + " " + extraClassname}>
        {products.filter((p) => !sold.has(p._id)).map((product) => {
          const name = product.translations[language].name;
          const hasDiscount = Boolean(product.discountPrice);
          const discountPct = hasDiscount
            ? Math.round(
                ((product.price - (product.discountPrice as number)) /
                  product.price) *
                  100,
              )
            : 0;
          return (
            <div
              key={product._id}
              className="group relative flex flex-col justify-between border border-solid border-border-primary rounded-lg overflow-hidden bg-background-secondary transition-all duration-200 hover:border-[#3a3a3a] hover:shadow-[0_8px_24px_rgba(0,0,0,0.4)]"
            >
              {isUnique(product) && (
                <span className="absolute top-2 right-2 z-10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white bg-black/70 border border-white/30 rounded-full">
                  {t("productDetails.uniquePiece")}
                </span>
              )}
              {isCounted(product) && (
                <span className="absolute top-2 right-2 z-10 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-white bg-black/70 border border-white/30 rounded-full">
                  {t("productDetails.inStock")}
                </span>
              )}
              {hasDiscount && (
                <span className="absolute top-2 left-2 z-10 inline-flex items-center justify-center px-2 py-0.5 text-xs font-semibold text-white bg-[#E53E3E] rounded-full shadow-md">
                  -{discountPct}%
                </span>
              )}
              <Link
                href={`/${product.categories[0] || "shop"}/${product._id}`}
                aria-label={name}
                className="flex flex-col overflow-hidden"
              >
                <div className="relative w-full aspect-[2/3] bg-transparent overflow-hidden">
                  <div className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.04]">
                    <Images
                      src={product.images[0]}
                      alt={name}
                      className="brightness-95 group-hover:brightness-100 transition duration-200"
                    />
                  </div>
                </div>
              </Link>
              <div className="flex flex-col gap-1 sm:gap-1.5 px-2.5 py-2.5 sm:px-3.5 sm:py-3 border-t border-border-primary">
                <Link href={`/${product.categories[0] || "shop"}/${product._id}`} className="min-w-0">
                  <h2 className="text-sm font-semibold line-clamp-2 sm:line-clamp-1">{name}</h2>
                </Link>
                {hasDiscount ? (
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold">
                      {formatPrice(product.discountPrice as number, i18n.language)}
                    </span>
                    <span className="text-xs line-through text-[#7F7F7F]">
                      {formatPrice(product.price, i18n.language)}
                    </span>
                  </div>
                ) : (
                  <span className="text-sm">{formatPrice(product.price, i18n.language)}</span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
