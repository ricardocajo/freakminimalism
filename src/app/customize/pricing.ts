import type { CustomSpec } from "@/types/types";

// Prices of customised pieces, shared by the Personalizar page (to show them)
// and the checkout route (which recomputes them and never trusts the client).
// Filled in from docs/catalogue-data.xlsx ("Blanks", "Embroidery", "Patches").
//
// A model, tier or patch size without a price can't be bought online: the
// page then ends in a WhatsApp order instead, so nothing sells half-priced.

export type EmbroideryTier = "small" | "medium" | "large";

/** Which price tier each embroidery position belongs to. */
export const AREA_TIER: Record<string, EmbroideryTier> = {
  peito: "small",
  nuca: "small",
  "chapeu-frente": "small",
  perna: "small",
  "frente-media": "medium",
  "costas-media": "medium",
  "frente-grande": "large",
  "costas-grande": "large",
};

/** Price added per embroidered position, in cents. */
export const EMBROIDERY_TIER_CENTS: Partial<Record<EmbroideryTier, number>> = {};

/** Base price of a customised piece (before embroidery), in cents, by blank id. */
export const CUSTOM_BASE_CENTS: Record<string, number> = {};

/** Extra cents for some sizes, by blank id: { "king-hood": { "Extra Grande (XL)": 200 } }. */
export const SIZE_SURCHARGE_CENTS: Record<string, Record<string, number>> = {};

/** Price of one patch by its largest side and the quantity ordered. Sorted by maxSideMm. */
export const PATCH_PRICES: { maxSideMm: number; byQuantity: { minQty: number; cents: number }[] }[] = [];

/** Most units of one customised line per order. */
export const MAX_CUSTOM_GARMENTS = 20;
export const MAX_PATCHES = 500;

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
