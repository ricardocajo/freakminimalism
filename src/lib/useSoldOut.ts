"use client";

import { useSyncExternalStore } from "react";
import { products } from "@/data/products";
import { isUnique } from "@/data/options";

// Sold one-off pieces, read from /api/stock once per page load. Empty on the
// server and during hydration, so the HTML matches; nothing is fetched when
// the catalogue has no unique pieces.

const EMPTY: ReadonlySet<string> = new Set();
const hasUnique = products.some(isUnique);

let sold: ReadonlySet<string> = EMPTY;
let started = false;
const listeners = new Set<() => void>();

function load() {
  if (started || !hasUnique) return;
  started = true;
  fetch("/api/stock")
    .then((r) => (r.ok ? r.json() : { sold: [] }))
    .then((data: { sold?: unknown }) => {
      if (!Array.isArray(data.sold) || data.sold.length === 0) return;
      sold = new Set(data.sold.filter((x): x is string => typeof x === "string"));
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
