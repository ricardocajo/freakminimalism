"use client";

import { useSyncExternalStore } from "react";
import { products } from "@/data/products";
import { isCounted, isUnique } from "@/data/options";
import type { Units } from "@/lib/stock";

// Sold one-off pieces and the units left of counted pieces, read from
// /api/stock once per page load. Empty on the server and during hydration, so
// the HTML matches; nothing is fetched when the catalogue has neither kind.

const EMPTY: ReadonlySet<string> = new Set();
const NO_UNITS: Readonly<Record<string, Units>> = {};
const ZERO: Units = {};
const needsStock = products.some((p) => isUnique(p) || isCounted(p));

let sold: ReadonlySet<string> = EMPTY;
let units: Readonly<Record<string, Units>> = NO_UNITS;
let loaded = false;
let started = false;
const listeners = new Set<() => void>();

function load() {
  if (started || !needsStock) return;
  started = true;
  fetch("/api/stock")
    .then((r) => (r.ok ? r.json() : { sold: [] }))
    .then((data: { sold?: unknown; units?: unknown }) => {
      if (Array.isArray(data.sold) && data.sold.length > 0) {
        sold = new Set(data.sold.filter((x): x is string => typeof x === "string"));
      }
      if (data.units && typeof data.units === "object") {
        units = data.units as Record<string, Units>;
      }
      loaded = true;
      listeners.forEach((l) => l());
    })
    .catch(() => undefined);
}

const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  load();
  return () => listeners.delete(onChange);
};

export const useSoldOut = (): ReadonlySet<string> =>
  useSyncExternalStore(subscribe, () => sold, () => EMPTY);

/**
 * Units left of a counted piece per "<colour>|<size>", or null until they are
 * known (server render, hydration, or /api/stock failed): then nothing is
 * greyed out and checkout still checks.
 */
export const useUnits = (priceId: string): Units | null =>
  useSyncExternalStore(
    subscribe,
    () => (loaded ? (units[priceId] ?? ZERO) : null),
    () => null,
  );
