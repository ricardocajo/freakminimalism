/**
 * FREAK CARD login in the shop's cart (FREAK-CARD-PLAN, Phase 4).
 *
 * The member types their email, gets the same 6-digit code as the card app and
 * types it here. The session (Supabase access + refresh token) stays in this
 * browser only (localStorage on www.freak-minimalism.com), so next time there's
 * no code for weeks. Plain fetch calls to Supabase Auth: no extra library.
 *
 * The browser never decides the member's plan or benefits: the checkout route
 * sends the access token to Supabase (fm_beneficios), which checks it.
 */
import { SUPABASE_ANON_KEY, SUPABASE_URL } from "./supabasePublic";

const STORAGE_KEY = "fc_shop_session";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface FreakCardSession {
  accessToken: string;
  refreshToken: string;
  /** Unix seconds. */
  expiresAt: number;
  userId: string;
  email: string;
}

export interface FreakCardBenefits {
  user_id: string;
  email: string;
  username: string | null;
  tier: "MEMBRO" | "INSIDER" | "FOUNDER" | string;
  discount_pct: number;
  discount_available: boolean;
  free_shipping_available: boolean;
  free_embroidery_available: boolean;
  /** Hours before a launch the member may buy (Ultimate 48, Mega 24, others 0). */
  early_access_hours?: number;
}

export type AuthError = "invalid_email" | "not_member" | "wrong_code" | "rate_limited" | "network" | "failed";

const headers = { apikey: SUPABASE_ANON_KEY, "Content-Type": "application/json" };

function classify(status: number, body: { error_code?: string; code?: string; msg?: string; message?: string }): AuthError {
  const code = String(body.error_code || body.code || "");
  const msg = String(body.msg || body.message || "");
  if (status === 429 || /rate|over_email|over_request/i.test(code + msg)) return "rate_limited";
  if (code === "otp_expired" || /expired|invalid/i.test(msg) && /token|otp/i.test(msg)) return "wrong_code";
  if (code === "otp_disabled" || code === "signup_disabled" || /signups not allowed|user not found/i.test(msg)) return "not_member";
  if (code === "email_address_invalid" || /invalid.*email/i.test(msg)) return "invalid_email";
  return "failed";
}

interface AuthData {
  access_token?: string;
  refresh_token?: string;
  expires_at?: number;
  expires_in?: number;
  user?: { id?: string; email?: string };
}

async function call(path: string, body: unknown): Promise<{ ok: true; data: AuthData } | { ok: false; error: AuthError }> {
  try {
    const res = await fetch(`${SUPABASE_URL}/auth/v1/${path}`, { method: "POST", headers, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) return { ok: false, error: classify(res.status, data) };
    return { ok: true, data };
  } catch {
    return { ok: false, error: "network" };
  }
}

function save({ access_token, refresh_token, expires_at, expires_in, user }: AuthData): FreakCardSession | null {
  if (!access_token || !refresh_token || !user?.id || !UUID_RE.test(user.id)) return null;
  const s: FreakCardSession = {
    accessToken: access_token,
    refreshToken: refresh_token,
    expiresAt: expires_at || Math.floor(Date.now() / 1000) + (expires_in || 3600),
    userId: user.id,
    email: (user.email ?? "").toLowerCase(),
  };
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(s)); } catch { /* private mode: session for this page only */ }
  return s;
}

export function readSession(): FreakCardSession | null {
  if (typeof window === "undefined") return null;
  try {
    const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    return s && typeof s.accessToken === "string" && typeof s.refreshToken === "string" && UUID_RE.test(s.userId) ? s : null;
  } catch {
    return null;
  }
}

/** Sends the code. Only existing members: the shop never creates accounts. */
export async function sendCode(email: string) {
  return call("otp", { email, create_user: false });
}

export async function verifyCode(email: string, token: string) {
  const r = await call("verify", { type: "email", email, token });
  if (!r.ok) return r;
  const s = save(r.data);
  return s ? ({ ok: true, session: s } as const) : ({ ok: false, error: "failed" } as const);
}

/** A valid access token, refreshed if it expires within a minute; null = signed out. */
export async function getAccessToken(): Promise<string | null> {
  const s = readSession();
  if (!s) return null;
  if (s.expiresAt - 60 > Date.now() / 1000) return s.accessToken;
  const r = await call("token?grant_type=refresh_token", { refresh_token: s.refreshToken });
  if (!r.ok) {
    // A refused refresh means the login ended (logged out elsewhere, revoked): forget it.
    if (r.error !== "network") signOut();
    return null;
  }
  return save(r.data)?.accessToken ?? null;
}

export function signOut() {
  const s = readSession();
  try { localStorage.removeItem(STORAGE_KEY); } catch { /* ok */ }
  if (s) {
    fetch(`${SUPABASE_URL}/auth/v1/logout?scope=local`, {
      method: "POST",
      headers: { ...headers, Authorization: `Bearer ${s.accessToken}` },
    }).catch(() => { /* best effort */ });
  }
}

/** For showing the perks in the cart only. The checkout route asks Supabase again. */
export async function fetchBenefits(): Promise<FreakCardBenefits | null> {
  const token = await getAccessToken();
  if (!token) return null;
  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/fm_beneficios`, {
      method: "POST",
      headers: { ...headers, Authorization: `Bearer ${token}` },
      body: "{}",
    });
    return res.ok ? await res.json() : null;
  } catch {
    return null;
  }
}

export const tierName = (tier: string) =>
  tier === "FOUNDER" ? "Ultimate Freak" : tier === "INSIDER" ? "Mega Freak" : "Membro";
