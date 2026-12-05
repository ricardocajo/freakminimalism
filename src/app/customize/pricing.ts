import type { CustomSpec } from "@/types/types";
import { fallbackSizes, type PrintProfile } from "./data";
import { AREA_TIER_DATA, BLANK_DATA, EMBROIDERY_TIER_DATA, PATCH_PRICE_DATA } from "@/data/catalogue.generated";

// Prices of customised pieces, shared by the Personalizar page (to show them)
// and the checkout route (which recomputes them and never trusts the client).
// Filled in from docs/catalogue-data.xlsx ("Blanks", "Embroidery", "Patches")
// by `npm run catalogue:import`.
//
// A model, tier or patch size without a price can't be bought online: the
// page then ends in a WhatsApp order instead, so nothing sells half-priced.

export type EmbroideryTier = "small" | "medium" | "large";

/** Which price tier each embroidery position belongs to. */
export const AREA_TIER = AREA_TIER_DATA as Record<string, EmbroideryTier>;

/** Price added per embroidered position, in cents. */
export const EMBROIDERY_TIER_CENTS = EMBROIDERY_TIER_DATA as Partial<Record<EmbroideryTier, number>>;

const onlineBlanks = Object.entries(BLANK_DATA).filter(([, b]) => b.online && b.baseCents !== null);

/** Base price of a customised piece (before embroidery), in cents, by blank id. */
export const CUSTOM_BASE_CENTS: Record<string, number> = Object.fromEntries(onlineBlanks.map(([id, b]) => [id, b.baseCents!]));

/** Extra cents for some sizes, by blank id: { "king-hood": { "XXL": 200 } }. */
export const SIZE_SURCHARGE_CENTS: Record<string, Record<string, number>> = Object.fromEntries(
  onlineBlanks.map(([id, b]) => [id, b.surchargeCents]),
);

/** Price of one patch by its largest side and the quantity ordered. Sorted by maxSideMm. */
export const PATCH_PRICES = PATCH_PRICE_DATA;

/** Most units of one customised line per order. More patches than this: quote on WhatsApp. */
export const MAX_CUSTOM_GARMENTS = 20;
export const MAX_PATCHES = 50;
/** Highest patch quantity the page lets you type (above MAX_PATCHES it ends in a quote). */
export const MAX_PATCHES_QUOTE = 1000;

const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/**
 * Blank id for a category/model (the same ids as the "Blanks" tab), e.g.
 * "king-t-shirt-150", "chapeus-basebol". T-shirts are priced per fabric weight.
 */
export const blankIdFor = (category: string, model: string, density?: string) =>
  slug(`${category}-${model}`) + (model === "T-Shirt" && density ? `-${density}` : "");

// King/Queen T-shirts come in two weights; before one is picked, use the 150.
const defaultDensity = (category: string, model: string) =>
  model === "T-Shirt" && (category === "King" || category === "Queen") ? "150" : undefined;

/** Sizes a model is made in (from its blank). T-shirts: those of the chosen weight, else the first. */
export const sizesForModel = (category: string, model: string, density: string | undefined, profile: PrintProfile) => {
  const blank = BLANK_DATA[blankIdFor(category, model, density ?? defaultDensity(category, model))];
  return blank?.sizes.length ? blank.sizes : fallbackSizes(profile);
};

/** Colours that can be sold for a model (photo labels), or null when every photo colour can. */
export const sellableColors = (category: string, model: string, density: string | undefined): Set<string> | null => {
  const blank = BLANK_DATA[blankIdFor(category, model, density ?? defaultDensity(category, model))];
  return blank ? new Set(blank.colors.map((c) => c.id)) : null;
};

export interface PriceLine {
  /** "base" or an area id. */
  key: string;
  cents: number;
}

export interface CustomPrice {
  unitCents: number;
  lines: PriceLine[];
}

export function priceCustom(spec: CustomSpec, quantity = 1): CustomPrice | null {
  if (spec.kind === "patch") {
    if (quantity > MAX_PATCHES) return null;
    const side = Math.max(spec.widthMm, spec.heightMm);
    const bracket = PATCH_PRICES.find((b) => side <= b.maxSideMm);
    const tier = bracket?.byQuantity
      .filter((q) => quantity >= q.minQty)
      .sort((a, b) => b.minQty - a.minQty)[0];
    return tier ? { unitCents: tier.cents, lines: [{ key: "patch", cents: tier.cents }] } : null;
  }

  const blank = blankIdFor(spec.category, spec.model, spec.density);
  const base = CUSTOM_BASE_CENTS[blank];
  if (base === undefined || spec.areas.length === 0) return null;
  const lines: PriceLine[] = [{ key: "base", cents: base + (SIZE_SURCHARGE_CENTS[blank]?.[spec.size] ?? 0) }];
  for (const area of spec.areas) {
    const tier = AREA_TIER[area.areaId];
    const cents = tier ? EMBROIDERY_TIER_CENTS[tier] : undefined;
    if (cents === undefined) return null;
    lines.push({ key: area.areaId, cents });
  }
  return { unitCents: lines.reduce((sum, l) => sum + l.cents, 0), lines };
}

/** What Ultimate's free small embroidery is worth on this piece: 0 unless it has a small position. */
export const smallEmbroideryCents = (spec: CustomSpec) =>
  spec.kind === "garment" && spec.areas.some((a) => AREA_TIER[a.areaId] === "small") ? (EMBROIDERY_TIER_CENTS.small ?? 0) : 0;

/** Lowest price for a model with one small embroidery ("desde 25 €"), or null when not priced. */
export function startingPriceCents(category: string, model: string, densities: (string | undefined)[] = [undefined]) {
  const small = EMBROIDERY_TIER_CENTS.small;
  if (small === undefined) return null;
  const bases = densities
    .map((d) => CUSTOM_BASE_CENTS[blankIdFor(category, model, d)])
    .filter((c): c is number => c !== undefined);
  return bases.length ? Math.min(...bases) + small : null;
}

/** True when patches can be bought online. */
export const patchesPriced = () => PATCH_PRICES.length > 0;
