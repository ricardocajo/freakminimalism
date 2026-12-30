"use client";

import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { type CartItem } from "@/types/types";
import { products } from "@/data/products";
import { isUnique, isValidChoice, photoFor } from "@/data/options";
import { MAX_CUSTOM_GARMENTS, MAX_PATCHES, priceCustom } from "@/app/customize/pricing";
import { validateCustomSpec } from "@/app/customize/validate";
import { customName } from "@/app/customize/describe";
import { toast } from "sonner";

export type { CartItem };

interface CartContextType {
  cart: CartItem[];
  totalItems: number;
  total: number;
  /** Returns false when the product is already at MAX_PER_PRODUCT. */
  addToCart: (item: CartItem, quantity?: number) => boolean;
  removeFromCart: (item: CartItem) => void;
  decrementQuantity: (item: CartItem) => void;
  emptyCart: () => void;
  /** False until the saved cart has been read (server render and first client render). */
  hydrated: boolean;
}

// Versioned schema so we can throw away old cart shapes when the type changes.
const CART_STORAGE_KEY = "cart";

// Units of one product (all its colours/sizes together) a cart may hold. The
// checkout route applies the same limit per price ID; keep the two in step so
// the cart never builds an order the server will refuse.
export const MAX_PER_PRODUCT = 20;

export const unitsOfProduct = (cart: CartItem[], productId: string) =>
  cart.reduce((n, item) => (item._id === productId ? n + item.quantity : n), 0);

/** A one-off piece can be bought once; anything else up to MAX_PER_PRODUCT. */
export const isCustomId = (id: string) => id.startsWith("custom:");

export const maxUnitsOf = (productId: string, item?: CartItem) => {
  if (isCustomId(productId)) return item?.custom?.kind === "patch" ? MAX_PATCHES : MAX_CUSTOM_GARMENTS;
  const product = productById.get(productId);
  return product && isUnique(product) ? 1 : MAX_PER_PRODUCT;
};
const CART_SCHEMA_VERSION = 2;

const sameVariant = (a: CartItem, b: CartItem) =>
  a._id === b._id && a.color === b.color && a.size === b.size && a.threadColor === b.threadColor;

// Catalog lookup — re-derives display fields from the current products.ts so a
// user who edited their localStorage to set price=0 sees the canonical price.
const productById = new Map(products.map((p) => [p._id, p]));

// Customised pieces: the spec is re-checked and the price recomputed, the
// same way catalogue prices are re-read from products.ts.
function reconcileCustom(item: CartItem): CartItem | null {
  const spec = validateCustomSpec(item.custom, { requireDesigns: true });
  if (!spec) return null;
  const max = maxUnitsOf(item._id, item);
  const qty = Math.max(1, Math.min(max, Number.isInteger(item.quantity) ? item.quantity : 1));
  const price = priceCustom(spec, qty);
  if (!price) return null;
  return {
    _id: item._id,
    name: customName(spec),
    price: price.unitCents / 100,
    color: spec.kind === "garment" ? spec.color : "",
    size: spec.kind === "garment" ? spec.size : `${spec.widthMm} × ${spec.heightMm} mm`,
    image: typeof item.image === "string" && item.image.startsWith("/images/") ? item.image : "/images/customize-banner.webp",
    quantity: qty,
    custom: spec,
  };
}

function reconcile(item: CartItem): CartItem | null {
  if (isCustomId(item._id)) return reconcileCustom(item);
  const product = productById.get(item._id);
  if (!product) return null; // discarded: product no longer exists in catalog
  // Discarded too when the colour/size/thread is no longer offered (the
  // checkout route would refuse it).
  if (!isValidChoice(product, item)) return null;
  const qty = Math.max(1, Math.min(maxUnitsOf(product._id), Number.isInteger(item.quantity) ? item.quantity : 1));
  // Prices come from the catalog, but sanity-check them anyway (negative or astronomically
  // large values would indicate a corrupted catalog entry rather than tampered storage).
  if (product.price < 0 || product.price > 10_000) return null;
  return {
    ...item,
    // Always pull these from the catalog, never trust localStorage:
    price: product.price,
    discountPrice: product.discountPrice,
    image: photoFor(product, item.color) ?? item.image,
    quantity: qty,
  };
}

const parseCart = (saved: string | null): CartItem[] => {
  if (!saved) return [];
  try {
    const parsed = JSON.parse(saved);
    // Old (pre-v2) shape was a bare array. New shape is { v, items }.
    let rawItems: unknown[] = [];
    if (Array.isArray(parsed)) {
      rawItems = parsed;
    } else if (parsed && parsed.v === CART_SCHEMA_VERSION && Array.isArray(parsed.items)) {
      rawItems = parsed.items;
    } else {
      return [];
    }
    return rawItems
      .filter((x): x is CartItem => !!x && typeof x === "object" && typeof (x as CartItem)._id === "string")
      .map(reconcile)
      .filter((x): x is CartItem => x !== null);
  } catch {
    return [];
  }
};

// localStorage is the store; React reads it through useSyncExternalStore. The
// server and the hydration render see EMPTY_CART, so the HTML matches, then
// React re-renders with the saved cart.
const EMPTY_CART: CartItem[] = [];

const readRaw = (): string | null => {
  try {
    return window.localStorage.getItem(CART_STORAGE_KEY);
  } catch {
    return null; // storage disabled (e.g. some private modes)
  }
};

// getSnapshot must return the same array while the stored text is unchanged.
let cache: { raw: string | null; items: CartItem[] } = { raw: null, items: EMPTY_CART };

const getSnapshot = (): CartItem[] => {
  const raw = readRaw();
  if (raw !== cache.raw) cache = { raw, items: parseCart(raw) };
  return cache.items;
};
const getServerSnapshot = () => EMPTY_CART;

const listeners = new Set<() => void>();

// Also listens to `storage`, which fires when another tab changes the cart, so
// several open tabs stay in step instead of the last one overwriting the rest.
const subscribe = (onChange: () => void) => {
  listeners.add(onChange);
  const onStorage = (e: StorageEvent) => {
    if (e.key === CART_STORAGE_KEY || e.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
};

const setCart = (update: (prev: CartItem[]) => CartItem[]) => {
  const prev = getSnapshot();
  const updated = update(prev);
  if (updated === prev) return;
  // Patch prices depend on the quantity: re-price customised lines on change.
  const items = updated.map((i) => (isCustomId(i._id) ? reconcileCustom(i) ?? i : i));
  const raw = JSON.stringify({ v: CART_SCHEMA_VERSION, items });
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, raw);
    cache = { raw, items };
  } catch (err) {
    // Keep the change for this page even though it couldn't be saved: the
    // stored text is unchanged, so getSnapshot keeps returning these items.
    cache = { raw: cache.raw, items };
    if (err instanceof DOMException && err.name === "QuotaExceededError") {
      toast.error("O teu armazenamento local está cheio. O carrinho pode não ter sido guardado.");
    }
  }
  listeners.forEach((l) => l());
};

const noopSubscribe = () => () => {};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const cart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const addToCart = (item: CartItem, quantity = 1) => {
    // Reconcile the incoming item against the catalog so a tampered call to
    // addToCart can't slip a fake price/name into the rendered cart.
    const reconciled = reconcile(item);
    if (!reconciled) return false;
    const max = maxUnitsOf(reconciled._id, reconciled);
    if (unitsOfProduct(cart, reconciled._id) >= max) return false;
    setCart((prev) => {
      // Re-checked against the latest state in case of rapid repeated clicks.
      if (unitsOfProduct(prev, reconciled._id) >= max) return prev;
      const existing = prev.find((cartItem) => sameVariant(cartItem, reconciled));
      if (existing) {
        return prev.map((cartItem) =>
          sameVariant(cartItem, reconciled)
            ? { ...cartItem, quantity: Math.min(max, cartItem.quantity + quantity) }
            : cartItem,
        );
      }
      return [...prev, { ...reconciled, quantity: Math.max(1, Math.min(max, quantity)) }];
    });
    return true;
  };

  const removeFromCart = (item: CartItem) => {
    setCart((prev) => prev.filter((cartItem) => !sameVariant(cartItem, item)));
  };

  const decrementQuantity = (item: CartItem) => {
    setCart((prev) => {
      const target = prev.find((cartItem) => sameVariant(cartItem, item));
      if (!target) return prev;
      if (target.quantity <= 1) {
        return prev.filter((cartItem) => !sameVariant(cartItem, item));
      }
      return prev.map((cartItem) =>
        sameVariant(cartItem, item)
          ? { ...cartItem, quantity: cartItem.quantity - 1 }
          : cartItem,
      );
    });
  };

  const emptyCart = () => setCart(() => []);

  const { totalItems, total } = useMemo(() => {
    let items = 0;
    let sum = 0;
    for (const item of cart) {
      items += item.quantity;
      const price = item.discountPrice ?? item.price;
      sum += price * item.quantity;
    }
    return { totalItems: items, total: sum };
  }, [cart]);

  return (
    <CartContext.Provider
      value={{ cart, totalItems, total, addToCart, removeFromCart, decrementQuantity, emptyCart, hydrated }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
