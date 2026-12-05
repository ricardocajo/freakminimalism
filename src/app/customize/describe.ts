import type { TFunction } from "i18next";
import type { CustomSpec } from "@/types/types";
import { THREAD_COLORS, garmentColorName } from "@/data/options";
import { printProfileFor } from "./data";
import { modelDirs } from "./validate";

// Portuguese text for a customised piece: the Stripe line, the payment
// description and the WhatsApp message all use it, since the shop reads them.

export function customName(spec: CustomSpec): string {
  if (spec.kind === "patch") return "Patch bordado personalizado";
  return `${spec.category} ${spec.model}${spec.density ? ` ${spec.density} g/m²` : ""} personalizada`;
}

const threadText = (thread?: string) =>
  !thread
    ? ""
    : thread === "design"
      ? " (cores do design)"
      : ` (linha ${THREAD_COLORS.find((t) => t.id === thread)?.pt ?? thread})`;

/** "Preto · Médio (M) · Peito + Costas grande (linha Dourado)" or "60 × 40 mm". */
export function customDescription(spec: CustomSpec): string {
  if (spec.kind === "patch") return `${spec.widthMm} × ${spec.heightMm} mm`;
  const dirs = modelDirs(spec.category, spec.model);
  const profile = printProfileFor(dirs?.cat, dirs?.model);
  const areas = spec.areas
    .map((a) => (profile.areas.find((p) => p.id === a.areaId)?.label ?? a.areaId) + threadText(a.thread))
    .join(" + ");
  return [spec.color, spec.size, areas].join(" · ");
}

/** Design paths of a spec, in order. */
export const designPaths = (spec: CustomSpec): string[] =>
  spec.kind === "patch"
    ? spec.designPath ? [spec.designPath] : []
    : spec.areas.flatMap((a) => (a.designPath ? [a.designPath] : []));

type T = TFunction;

/** The same description in the visitor's language, for the cart. */
export function customDescriptionFor(spec: CustomSpec, t: T, lang: "pt" | "en" | "es"): string {
  if (spec.kind === "patch") return `${spec.widthMm} × ${spec.heightMm} mm`;
  const dirs = modelDirs(spec.category, spec.model);
  const profile = printProfileFor(dirs?.cat, dirs?.model);
  const areas = spec.areas
    .map((a) => {
      const label = t(`customize.areas.${a.areaId}`, {
        defaultValue: profile.areas.find((p) => p.id === a.areaId)?.label ?? a.areaId,
      });
      if (!a.thread) return label;
      const thread = a.thread === "design" ? t("customize.threadDesign") : THREAD_COLORS.find((c) => c.id === a.thread)?.[lang] ?? a.thread;
      return `${label} (${thread})`;
    })
    .join(" + ");
  return [garmentColorName(spec.color, lang), t(`sizes.${spec.size}`, { defaultValue: spec.size }), areas].join(" · ");
}
