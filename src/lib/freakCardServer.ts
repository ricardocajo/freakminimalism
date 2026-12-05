// Server side (checkout route only): asks Supabase which perks the signed-in
// member has. Supabase checks the member's access token itself, so a fake or
// expired token gets nothing. Uses the PUBLIC anon key: no secret on Vercel.
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabasePublic";
import type { FreakCardBenefits } from "./freakCardAuth";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// A JWT: three base64url parts. Anything else isn't sent to Supabase.
const JWT_RE = /^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/;

export async function memberBenefits(token: unknown): Promise<FreakCardBenefits | null> {
  if (typeof token !== "string" || token.length > 4096 || !JWT_RE.test(token)) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/fm_beneficios`, {
      method: "POST",
      headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: "{}",
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return null;
    const b = (await res.json()) as FreakCardBenefits;
    return b && typeof b.user_id === "string" && UUID_RE.test(b.user_id) ? b : null;
  } catch {
    // Supabase down: the customer still pays, without perks (never block a sale).
    return null;
  }
}
