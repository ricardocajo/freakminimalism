import { useCallback, useEffect, useState, useSyncExternalStore } from "react";
import type { Product } from "@/types/types";
import { fetchBenefits } from "@/lib/freakCardAuth";
import { earlyAccessOpen, isReleased, releaseMs } from "@/lib/release";

const MAX_TIMEOUT_MS = 2 ** 31 - 1;

/** Whether a product with `releaseAt` can be bought now, and if so only thanks to early access. */
export function useLaunch(product: Product) {
  const release = releaseMs(product);
  // The server render says "not yet", so the buy button never flashes before the launch.
  const released = useSyncExternalStore(
    useCallback((notify: () => void) => {
      if (release === null) return () => {};
      const id = setTimeout(notify, Math.min(Math.max(0, release - Date.now()), MAX_TIMEOUT_MS));
      return () => clearTimeout(id);
    }, [release]),
    () => isReleased(product),
    () => release === null,
  );
  const [early, setEarly] = useState(false);
  useEffect(() => {
    if (released || release === null) return;
    void fetchBenefits().then((b) => setEarly(!!b?.early_access_hours && earlyAccessOpen(product, b.early_access_hours)));
  }, [product, release, released]);
  return { release, upcoming: !released && !early, earlyAccess: !released && early };
}
