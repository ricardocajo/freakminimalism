import { CATEGORIES, type Category, type PrintSide, type Subcategory } from "./data";
import type { DesignFile } from "./components/DesignDrop";

// The order being built, kept for the browser tab so a refresh or a trip to
// another page doesn't lose it.

const STORAGE_KEY = "fm.customizeDraft";

export interface AreaChoice {
  areaId: string;
  design: DesignFile | null;
  thread?: string;
}

export interface Draft {
  flow: "garment" | "patch";
  category: Category | null;
  sub: Subcategory | null;
  density: string | null;
  color: string | null;
  size: string | null;
  areas: Partial<Record<PrintSide, AreaChoice>>;
  designLater: boolean;
  notes: string;
  quantity: number;
  patch: { width: string; height: string; design: DesignFile | null };
}

/** Object URLs die with the page, so a restored design has no thumbnail. */
const withoutPreview = (key: string, value: unknown) => (key === "preview" ? undefined : value);

export function saveDraft({ category, sub, ...rest }: Draft) {
  try {
    const saved = { ...rest, category: category?.name, model: sub?.name };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(saved, withoutPreview));
  } catch {
    // Storage blocked (private mode): the order just won't survive a refresh.
  }
}

export function readDraft(): Draft | null {
  try {
    const raw = sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const { category: categoryName, model, ...rest } = JSON.parse(raw);
    const category = CATEGORIES.find((c) => c.name === categoryName) ?? null;
    const sub = category?.subcategories.find((s) => s.name === model) ?? null;
    return { ...rest, category, sub };
  } catch {
    return null;
  }
}
