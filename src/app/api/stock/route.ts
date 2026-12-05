import Stripe from "stripe";
import { NextResponse } from "next/server";
import { UNIQUE_PRODUCT_IDS, isSold } from "@/lib/stock";

// Which one-off pieces have sold, so the grid and product pages can update
// without a redeploy. Cached at the edge for a minute.

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-08-27.basil",
});

export async function GET() {
  let sold: string[] = [];
  try {
    const flags = await Promise.all(UNIQUE_PRODUCT_IDS.map((id) => isSold(stripe, id)));
    sold = UNIQUE_PRODUCT_IDS.filter((_, i) => flags[i]);
  } catch (error) {
    // Show everything rather than break the shop; checkout still re-checks.
    console.error("Stock lookup failed:", error);
    return NextResponse.json({ sold }, { headers: { "Cache-Control": "no-store" } });
  }
  return NextResponse.json(
    { sold },
    { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" } },
  );
}
