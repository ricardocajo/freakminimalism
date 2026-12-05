import type { Product } from "@/types/types";
import { colorMapping } from "@/helpers/colorMapping";

// What each product can be bought in. Garments and hats are made to order on a
// "blank" (the supplier garment we embroider), so their sizes and colours come
// from that blank; everything else lists its own. The checkout route checks
// every cart line against productOptions(), so the page and Stripe agree.
//
// THREAD_COLORS and BLANKS are filled in from docs/catalogue-data.xlsx. Until a
// product has a blank, it keeps the colours/sizes written in products.ts.

export type Lang = "pt" | "en" | "es";

export interface ColorOption {
  /** Stored in the cart and sent to Stripe. */
  id: string;
  pt: string;
  en: string;
  es: string;
  hex: string;
}

export interface Blank {
  id: string;
  sizes: string[];
  colors: ColorOption[];
}

export const THREAD_COLORS: ColorOption[] = [];

export const BLANKS: Record<string, Blank> = {};

/** A colour as shown on the page: either a blank/thread colour or a catalogue colour name. */
export interface ColorChoice {
  id: string;
  /** Translated name, when the option carries its own (blank and thread colours). */
  names?: Record<Lang, string>;
  css: string;
}

export interface ProductOptions {
  sizes: string[];
  colors: ColorChoice[];
  /** Empty when the thread colour can't be chosen (it stays as in the photo). */
  threadColors: ColorChoice[];
}

const fromOption = (o: ColorOption): ColorChoice => ({
  id: o.id,
  names: { pt: o.pt, en: o.en, es: o.es },
  css: o.hex,
});

// Catalogue colours are stored as English names ("Black") and translated via
// the `colors` locale group; colorMapping gives the swatch colour.
const fromCatalogue = (name: string): ColorChoice => ({ id: name, css: colorMapping[name] ?? name });

export const isUnique = (product: Product) => product.edition === "unique";

export function productOptions(product: Product): ProductOptions {
  const blank = !isUnique(product) && product.blank ? BLANKS[product.blank] : undefined;
  const threads =
    isUnique(product) || !product.threadColors
      ? []
      : product.threadColors === "all"
        ? THREAD_COLORS
        : THREAD_COLORS.filter((c) => (product.threadColors as string[]).includes(c.id));
  return {
    sizes: blank?.sizes ?? product.sizes,
    colors: blank ? blank.colors.map(fromOption) : product.colors.map(fromCatalogue),
    threadColors: threads.map(fromOption),
  };
}

/** True when this colour/size/thread combination can be bought for the product. */
export function isValidChoice(
  product: Product,
  choice: { color?: unknown; size?: unknown; threadColor?: unknown },
): boolean {
  const opts = productOptions(product);
  if (typeof choice.color !== "string" || !opts.colors.some((c) => c.id === choice.color)) return false;
  if (typeof choice.size !== "string" || !opts.sizes.includes(choice.size)) return false;
  if (opts.threadColors.length === 0) return choice.threadColor === undefined || choice.threadColor === null;
  return typeof choice.threadColor === "string" && opts.threadColors.some((c) => c.id === choice.threadColor);
}

/** Name to show for a colour id: its own translation, else the `colors` locale group. */
export function colorName(
  choice: ColorChoice | undefined,
  id: string,
  lang: Lang,
  t: (key: string, opts: { defaultValue: string }) => string,
): string {
  if (choice?.names) return choice.names[lang];
  return t(`colors.${id}`, { defaultValue: id });
}

/** Working days until a made-to-order piece ships (from catalogue-data.xlsx); null hides the note. */
export const MADE_TO_ORDER_DAYS: number | null = null;
