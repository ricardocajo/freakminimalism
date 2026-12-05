// Product launches and FREAK CARD early access (FREAK-CARD-PLAN, Phase 4b).
import type { Product } from "@/types/types";

/** Launch time in ms, or null when the product has no (valid) releaseAt. */
export function releaseMs(p: Pick<Product, "releaseAt">): number | null {
  if (!p.releaseAt) return null;
  const t = Date.parse(p.releaseAt);
  return Number.isFinite(t) ? t : null;
}

export const isReleased = (p: Pick<Product, "releaseAt">, now = Date.now()) => {
  const t = releaseMs(p);
  return t === null || now >= t;
};

/** True when a member with `earlyHours` of early access may already buy it. */
export const earlyAccessOpen = (p: Pick<Product, "releaseAt">, earlyHours: number, now = Date.now()) => {
  const t = releaseMs(p);
  return t === null || now >= t - Math.max(0, earlyHours) * 3600 * 1000;
};
