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
   * "stock": ready-made pieces counted per colour/size. The units live on the Stripe
   *   price (metadata `stock`, see lib/stock.ts) and go down when an order is paid.
   */
  edition?: "unique" | "made-to-order" | "stock";
  /** BLANKS id in data/options.ts: sizes and colours come from that blank. */
  blank?: string;
  /**
   * Colours seen in the photos, each with the photo that shows it: the only ones sold.
   * Without it, a product made on a `blank` offers every colour of that blank.
   */
  photoColors?: Record<string, string>;
  /** Thread colours the customer may pick instead of those in the photo: "all", a list of THREAD_COLORS ids, or none. */
  threadColors?: "all" | string[];
  /**
   * Launch date and time (ISO 8601 with offset, e.g. "2026-12-20T10:00:00+00:00").
   * Until then the product is out of the grid, search and sitemap; its page says
   * "Disponível a …" and only FREAK CARD members whose early access has opened can
   * buy it (Mega 24 h before, Ultimate 48 h before). The checkout route enforces it.
   */
  releaseAt?: string;
}

/** One embroidery position on a customised garment. */
export interface CustomArea {
  /** PrintArea id from customize/data.ts, e.g. "peito". */
  areaId: string;
  /** Storage path of the uploaded design: pending/<uuid>/<file>. Optional only for WhatsApp orders. */
  designPath?: string;
  /** THREAD_COLORS id, or "design" for the colours of the design itself. */
  thread?: string;
}

/** What the customer built on the Personalizar page. Category/model names are the Portuguese ones from CATEGORIES. */
export type CustomSpec =
  | {
      kind: "garment";
      category: string;
      model: string;
      /** Fabric weight for models that have it ("150", "190", "240", "300"). */
      density?: string;
      /** Colour as shown to the shop (Portuguese label). */
      color: string;
      size: string;
      areas: CustomArea[];
      notes?: string;
    }
  | {
      kind: "patch";
      widthMm: number;
      heightMm: number;
      designPath?: string;
      notes?: string;
    };

export interface CartItem {
  _id: string;
  name: string;
  price: number;
  discountPrice?: number;
  color: string;
  size: string;
  /** THREAD_COLORS id, when the customer changed it; absent means the thread colours of the photo. */
  threadColor?: string;
  image: string;
  quantity: number;
  /** Set on items built on the Personalizar page; their _id is "custom:<uuid>". */
  custom?: CustomSpec;
}
