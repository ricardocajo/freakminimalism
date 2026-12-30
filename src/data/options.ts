import type { Product } from "@/types/types";
import { colorMapping } from "@/helpers/colorMapping";
import { BLANK_DATA, CUSTOM_DAYS_DATA, MADE_TO_ORDER_DAYS_DATA, THREAD_COLOR_DATA } from "./catalogue.generated";
import COLOUR_NAMES from "./colour-names.json";

// What each product can be bought in. Garments and hats are made to order on a
// "blank" (the supplier garment we embroider), so their sizes and colours come
// from that blank; everything else lists its own. The checkout route checks
// every cart line against productOptions(), so the page and Stripe agree.
//
// THREAD_COLORS and BLANKS come from docs/catalogue-data.xlsx via
// `npm run catalogue:import` (catalogue.generated.ts). Blank colour ids are the
// supplier photo names; their PT/EN/ES names are in colour-names.json.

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

export const THREAD_COLORS: ColorOption[] = THREAD_COLOR_DATA;

const NAMES = COLOUR_NAMES as Record<string, Record<Lang, string>>;

export const BLANKS: Record<string, Blank> = Object.fromEntries(
  Object.entries(BLANK_DATA).map(([id, b]) => [
    id,
    {
      id,
      sizes: b.sizes,
      colors: b.colors.map((c) => ({ id: c.id, ...(NAMES[c.id] ?? { pt: c.id, en: c.id, es: c.id }), hex: c.hex })),
    },
  ]),
);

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
  /** Alternatives to the thread colours in the photo; empty when they can't be changed. */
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

/** Ready-made pieces with units counted per colour/size (see lib/stock.ts). */
export const isCounted = (product: Product) => product.edition === "stock";

/** Ready-made (unique or counted): own colours/sizes, no blank, no thread choice, no make-to-order wait. */
export const isReadyMade = (product: Product) => isUnique(product) || isCounted(product);

/** Fails the build when a photo colour isn't one the product can be made in (e.g. renamed in the spreadsheet). */
function pickPhotoColors(product: Product, available: ColorChoice[]): ColorChoice[] {
  return Object.keys(product.photoColors!).map((id) => {
    const color = available.find((c) => c.id === id);
    if (!color) throw new Error(`${product.translations.pt.name} (${product._id}): photo colour "${id}" is not available`);
    return color;
  });
}

/** Photo of the product in a colour; the main photo when that colour has none of its own. */
export const photoFor = (product: Product, color: string | null): string =>
  (color && product.photoColors?.[color]) || product.images[0];

export function productOptions(product: Product): ProductOptions {
  const blank = !isReadyMade(product) && product.blank ? BLANKS[product.blank] : undefined;
  const threads =
    isReadyMade(product) || !product.threadColors
      ? []
      : product.threadColors === "all"
        ? THREAD_COLORS
        : THREAD_COLORS.filter((c) => (product.threadColors as string[]).includes(c.id));
  const colors = blank ? blank.colors.map(fromOption) : product.colors.map(fromCatalogue);
  return {
    sizes: blank?.sizes ?? product.sizes,
    colors: product.photoColors ? pickPhotoColors(product, colors) : colors,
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
  if (choice.threadColor === undefined || choice.threadColor === null) return true;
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
export const MADE_TO_ORDER_DAYS: number | null = MADE_TO_ORDER_DAYS_DATA;

/** Working days until a customised (Personalizar) piece ships; null hides the note. */
export const CUSTOM_DAYS: number | null = CUSTOM_DAYS_DATA;

/** Name of a garment colour (a supplier photo name such as "Azul Marinho") in the visitor's language. */
export const garmentColorName = (id: string, lang: Lang) => NAMES[id]?.[lang] ?? id;
