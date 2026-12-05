import type { CustomArea, CustomSpec } from "@/types/types";
import { THREAD_COLORS } from "@/data/options";
import { DESIGN_PATH_RE } from "@/lib/designUploads";
import { CATEGORIES, densityOptions, printProfileFor } from "./data";
import { sellableColors, sizesForModel } from "./pricing";

// Checks a CustomSpec from the browser (cart storage or the checkout request)
// against the catalogue of models, sizes and embroidery positions. Returns a
// clean copy, or null when anything is off.

const MAX_NOTES = 500;
const MAX_COLOR = 60;

const cleanText = (v: unknown, max: number) =>
  typeof v === "string" ? v.replace(/[\u0000-\u001f]+/g, " ").trim().slice(0, max) : "";

/** Category/model folder names ("KING", "T-SHIRT") for the Portuguese names in a spec. */
export function modelDirs(category: string, model: string) {
  const sub = CATEGORIES.find((c) => c.name === category)?.subcategories.find((s) => s.name === model);
  if (!sub) return null;
  const [, cat, dir] = sub.path.split("/").filter(Boolean);
  return { cat, model: dir, sub };
}

export function validateCustomSpec(raw: unknown, { requireDesigns }: { requireDesigns: boolean }): CustomSpec | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const notes = cleanText(r.notes, MAX_NOTES) || undefined;
  const design = (v: unknown) => (typeof v === "string" && DESIGN_PATH_RE.test(v) ? v : undefined);

  if (r.kind === "patch") {
    const w = Number(r.widthMm);
    const h = Number(r.heightMm);
    if (!Number.isInteger(w) || !Number.isInteger(h) || w < 10 || h < 10 || w > 300 || h > 300) return null;
    const designPath = design(r.designPath);
    if (requireDesigns && !designPath) return null;
    return { kind: "patch", widthMm: w, heightMm: h, ...(designPath ? { designPath } : {}), ...(notes ? { notes } : {}) };
  }

  if (r.kind !== "garment" || typeof r.category !== "string" || typeof r.model !== "string") return null;
  const dirs = modelDirs(r.category, r.model);
  if (!dirs) return null;
  const profile = printProfileFor(dirs.cat, dirs.model);

  const densities = densityOptions(dirs.cat, dirs.model).map((d) => d.value);
  const density = typeof r.density === "string" ? r.density : undefined;
  if (densities.length ? !density || !densities.includes(density) : density !== undefined) return null;
  if (typeof r.size !== "string" || !sizesForModel(r.category, r.model, density, profile).includes(r.size)) return null;
  const color = cleanText(r.color, MAX_COLOR);
  // Only colours the shop sells for this blank (its photo names), when the blank is known.
  const allowed = sellableColors(r.category, r.model, density);
  if (!color || (allowed && !allowed.has(color))) return null;

  if (!Array.isArray(r.areas) || r.areas.length === 0 || r.areas.length > 2) return null;
  const areas: CustomArea[] = [];
  const sides = new Set<string>();
  for (const a of r.areas as Record<string, unknown>[]) {
    const area = profile.areas.find((p) => p.id === a?.areaId);
    // One position per side of the garment.
    if (!area || sides.has(area.side)) return null;
    sides.add(area.side);
    const designPath = design(a.designPath);
    if (requireDesigns && !designPath) return null;
    if (a.designPath !== undefined && !designPath) return null;
    const thread = typeof a.thread === "string" ? a.thread : undefined;
    if (thread !== undefined && thread !== "design" && !THREAD_COLORS.some((t) => t.id === thread)) return null;
    areas.push({ areaId: area.id, ...(designPath ? { designPath } : {}), ...(thread ? { thread } : {}) });
  }

  return {
    kind: "garment",
    category: r.category,
    model: r.model,
    ...(density ? { density } : {}),
    color,
    size: r.size,
    areas,
    ...(notes ? { notes } : {}),
  };
}
