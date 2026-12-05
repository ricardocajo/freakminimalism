"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useMemo } from "react";
import { storefrontProducts as allProducts } from "@/data/products";
import { useSoldOut } from "@/lib/useSoldOut";
import { CustomizeBanner } from "@/components/common/CustomizeBanner";
import { Product } from "@/types/types";
import Image from "next/image";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { resolveLang } from "@/libs/utils";
import { formatPrice } from "@/lib/shop";

const normalizeText = (text: string): string => {
  if (!text) return "";
  return text.normalize("NFD").replace(/[^\w\s]/g, "").toLowerCase();
};

const SearchContent = () => {
  const searchParams = useSearchParams();
  const query = searchParams.get("q") || "";
  const { t, i18n } = useTranslation("common");
  const language = resolveLang(i18n.language);

  const sold = useSoldOut();
  const filteredProducts = useMemo<Product[]>(() => {
    const available = allProducts.filter((p) => !sold.has(p._id));
    if (!query) return available;
    const normalizedSearch = normalizeText(query.trim());

    return available.filter((product) => {
      const en = normalizeText(product.translations.en.name);
      const pt = normalizeText(product.translations.pt.name);
      const es = normalizeText(product.translations.es.name);

      return (
        [en, pt, es].some((n) => n.includes(normalizedSearch) || normalizedSearch.includes(n))
      );
    });
  }, [query, sold]);

  return (
    <section>
      <div className="flex flex-col gap-6 mt-4">
        <CustomizeBanner />
        <div className="container mx-auto">
          <h1 className="text-3xl font-bold mb-8 glow-title">{t("search.results")}</h1>
          <div className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-3.5 sm:gap-y-9 sm:grid-cols-auto-fill-250">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="flex justify-between border border-solid border-border-primary rounded-md overflow-hidden flex-col"
                >
                  <Link
                    href={`/${product.categories[0] || "shop"}/${product._id}`}
                    className="flex flex-col rounded-lg shadow-md overflow-hidden transition-all hover:scale-[1.02]"
                  >
                    <div className="relative w-full aspect-[2/3] brightness-90">
                      <Image
                        src={product.images[0]}
                        alt={product.translations[language].name}
                        fill
                        sizes="(max-width: 640px) 100vw, 250px"
                        className="object-cover"
                      />
                    </div>
                  </Link>
                  <div className="flex justify-between flex-col gap-2.5 p-3.5 bg-background-secondary z-10">
                    <div className="flex justify-between w-full">
                      <Link href={`/${product.categories[0] || "shop"}/${product._id}`} className="w-10/12">
                        <h2 className="text-sm font-semibold line-clamp-2 sm:line-clamp-1">
                          {product.translations[language].name}
                        </h2>
                      </Link>
                      {product.discountPrice && (
                        <span className="flex items-center justify-center px-2 py-1 text-xs font-semibold text-white bg-[#E53E3E] rounded-full">
                          {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {product.discountPrice ? (
                        <>
                          <span className="text-sm line-through text-[#A1A1A1]">{formatPrice(product.price, i18n.language)}</span>
                          <span className="text-sm font-semibold">{formatPrice(product.discountPrice, i18n.language)}</span>
                        </>
                      ) : (
                        <span className="text-sm">{formatPrice(product.price, i18n.language)}</span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center">
                <h3 className="text-sm text-center mb-4">
                  {t("search.noResults", { query })}
                </h3>
                <Link href="/" className="text-sm font-medium text-primary hover:underline">
                  {t("search.backToHome")}
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

export default function Search() {
  return (
    <Suspense fallback={null}>
      <SearchContent />
    </Suspense>
  );
}
