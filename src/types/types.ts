export interface ProductTranslations {
  en: {
    name: string;
    description: string;
    composition: string;
    care: string;
  };
  pt: {
    name: string;
    description: string;
    composition: string;
    care: string;
  };
  es: {
    name: string;
    description: string;
    composition: string;
    care: string;
  };
}

export interface Product {
  _id: string;
  translations: ProductTranslations;
  price: number;
  discountPrice?: number;
  images: string[];
  /** Used when the product has no `blank` (and always for unique pieces). */
  colors: string[];
  sizes: string[];
  categories: string[];
  /**
   * "unique": a one-off piece, sold once in the colour/size above.
   * "made-to-order" (default): unlimited, in every colour/size it can be made in.
   */
  edition?: "unique" | "made-to-order";
  /** BLANKS id in data/options.ts: sizes and colours come from that blank. */
  blank?: string;
  /** Thread colours the customer may pick: "all", a list of THREAD_COLORS ids, or none. */
  threadColors?: "all" | string[];
}

export interface CartItem {
  _id: string;
  name: string;
  price: number;
  discountPrice?: number;
  color: string;
  size: string;
  /** THREAD_COLORS id, when the product lets the customer choose it. */
  threadColor?: string;
  image: string;
  quantity: number;
}
