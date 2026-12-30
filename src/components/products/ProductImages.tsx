"use client";

import { Images } from "./Images";
import { MobileGallery } from "./MobileGallery";
import { Product } from "@/types/types";
import { useTranslation } from "react-i18next";
import { resolveLang } from "@/libs/utils";

interface ProductImagesProps {
  product: Product;
  /** Photo of the chosen colour, shown before the others. */
  first: string;
}

export const ProductImages = ({ product, first }: ProductImagesProps) => {
  const { i18n } = useTranslation();
  const language = resolveLang(i18n.language);
  const alt = product.translations[language].name;

  if (!product.images || product.images.length === 0) {
    return null;
  }

  const images = [first, ...product.images.filter((image) => image !== first)];

  return (
    <div className="flex flex-wrap justify-between">
      {/* Phone: swipeable track carrying every image */}
      <div className="grow-999 basis-0 lg:hidden">
        <MobileGallery key={first} images={images} alt={alt} />
      </div>

      {/* Desktop: two-column gallery of all images */}
      <div className="lg:grid hidden grid-cols-2 gap-0.5 min-w-grid-img">
        {images.map((image, index) => (
          <div
            key={image}
            className="inline-block w-full max-w-2xl mx-auto overflow-hidden rounded"
          >
            <Images
              src={image}
              alt={alt}
              width={850}
              height={1275}
              priority={index === 0}
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
