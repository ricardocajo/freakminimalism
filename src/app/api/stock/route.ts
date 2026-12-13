import Stripe from "stripe";
import { NextResponse } from "next/server";
import { COUNTED_PRODUCT_IDS, UNIQUE_PRODUCT_IDS, getUnits, isSold, type Units } from "@/lib/stock";

// Which one-off pieces have sold, and how many units of each counted piece are
// left, so the grid and product pages can update without a redeploy. Cached at
// the edge for a minute.

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-08-27.basil",
});

export async function GET() {
  let sold: string[] = [];
  const units: Record<string, Units> = {};
  try {
    const flags = await Promise.all(UNIQUE_PRODUCT_IDS.map((id) => isSold(stripe, id)));
    sold = UNIQUE_PRODUCT_IDS.filter((_, i) => flags[i]);
    const left = await Promise.all(COUNTED_PRODUCT_IDS.map((id) => getUnits(stripe, id)));
    COUNTED_PRODUCT_IDS.forEach((id, i) => {
      units[id] = left[i];
      if (Object.keys(left[i]).length === 0) sold.push(id);
    });
  } catch (error) {
    // Show everything rather than break the shop; checkout still re-checks.
    console.error("Stock lookup failed:", error);
    return NextResponse.json({ sold: [], units: {} }, { headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json(
    { sold, units },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
