"use client";

// FREAK CARD sign-in in the cart (FREAK-CARD-PLAN, Phase 4): email → 6-digit code
// → "Olá Ana · Ultimate Freak" with the perks. Shows the perks only; the checkout
// route asks Supabase again and decides what is applied.
import { useCallback, useEffect, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { isValidEmail } from "@/lib/email";
import {
  fetchBenefits,
  sendCode,
  signOut,
  tierName,
  verifyCode,
  type AuthError,
  type FreakCardBenefits,
} from "@/lib/freakCardAuth";

const CARD_URL = "https://cliente.freak-minimalism.com";
const RESEND_SECONDS = 60;

export function FreakCardPanel({ onBenefits }: { onBenefits: (b: FreakCardBenefits | null) => void }) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"email" | "code">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<AuthError | null>(null);
  const [left, setLeft] = useState(0);
  const [benefits, setBenefits] = useState<FreakCardBenefits | null>(null);

  const show = useCallback((b: FreakCardBenefits | null) => {
    setBenefits(b);
    onBenefits(b);
  }, [onBenefits]);

  // Remembered login from an earlier visit.
  useEffect(() => { void fetchBenefits().then(show); }, [show]);

  useEffect(() => {
    if (left <= 0) return;
    const id = setTimeout(() => setLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
  }, [left]);

  const send = async () => {
    setError(null);
    if (!isValidEmail(email)) return setError("invalid_email");
    setBusy(true);
    const r = await sendCode(email);
    setBusy(false);
    if (!r.ok) return setError(r.error);
    setStep("code");
    setLeft(RESEND_SECONDS);
  };

  const verify = async (token: string) => {
    setError(null);
    setBusy(true);
    const r = await verifyCode(email, token);
    if (!r.ok) {
      setBusy(false);
      setCode("");
      return setError(r.error);
    }
    const b = await fetchBenefits();
    setBusy(false);
    if (!b) return setError("network");
    show(b);
    setOpen(false);
    setStep("email");
    setCode("");
  };

  const leave = () => {
    signOut();
    show(null);
  };

  if (benefits) {
    const paid = benefits.tier === "FOUNDER" || benefits.tier === "INSIDER";
    const perks = [
      benefits.discount_available ? t("cartPage.freakCard.perkDiscount", { pct: benefits.discount_pct }) : null,
      benefits.free_shipping_available ? t("cartPage.freakCard.perkShipping") : null,
      benefits.free_embroidery_available ? t("cartPage.freakCard.perkEmbroidery") : null,
    ].filter(Boolean) as string[];
    return (
      <div className="flex flex-col gap-1.5 px-3.5 py-3 border-b border-border-primary bg-background-secondary">
        <div className="flex items-center gap-2">
          <span className="text-sm flex-1 min-w-0">
            {t("cartPage.freakCard.hello", { name: benefits.username || benefits.email })}
            <span className="opacity-70"> · {tierName(benefits.tier)}</span>
          </span>
          <button type="button" onClick={leave} className="text-xs underline opacity-60 hover:opacity-100 whitespace-nowrap">
            {t("cartPage.freakCard.signOut")}
          </button>
        </div>
        {perks.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {perks.map((p) => (
              <span key={p} className="text-xs rounded-full border border-emerald-500/40 text-emerald-300 px-2 py-0.5">{p}</span>
            ))}
          </div>
        ) : (
          <span className="text-xs text-[#A1A1A1]">
            {paid ? t("cartPage.freakCard.perksUsed") : t("cartPage.freakCard.pointsOnly")}
          </span>
        )}
      </div>
    );
  }

  const errorText = error ? t(`cartPage.freakCard.errors.${error}`) : null;
  return (
    <div className="border-b border-border-primary bg-background-secondary">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-sm text-left hover:bg-white/5 transition-colors"
      >
        <span>{t("cartPage.freakCard.question")}</span>
        <ChevronDown className={`w-4 h-4 shrink-0 text-[#A1A1A1] transition-transform ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>
      {open && (
        <div className="flex flex-col gap-2 px-3.5 pb-3">
          {step === "email" ? (
            <form
              className="flex gap-2"
              onSubmit={(e) => { e.preventDefault(); void send(); }}
            >
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value.trim().toLowerCase())}
                placeholder={t("cartPage.freakCard.placeholder")}
                aria-label={t("cartPage.freakCard.ariaLabel")}
                autoComplete="email"
                inputMode="email"
                autoFocus
                className="min-w-0 flex-1 bg-transparent border border-border-primary rounded px-3 py-2 text-base sm:text-sm placeholder:text-[#777] focus:outline-none focus:border-border-secondary"
              />
              <button type="submit" disabled={busy} className="rounded bg-white text-black text-sm font-semibold px-3 disabled:opacity-50">
                {t("cartPage.freakCard.sendCode")}
              </button>
            </form>
          ) : (
            <>
              <p className="text-xs text-[#A1A1A1]">{t("cartPage.freakCard.codeSent", { email })}</p>
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  const v = e.target.value.replace(/\D/g, "").slice(0, 8);
                  setCode(v);
                  if (v.length === 6 && !busy) void verify(v);
                }}
                inputMode="numeric"
                autoComplete="one-time-code"
                autoFocus
                aria-label={t("cartPage.freakCard.codeLabel")}
                placeholder="······"
                className="w-full bg-transparent border border-border-primary rounded px-3 py-2 text-center text-2xl tracking-[0.4em] font-semibold placeholder:text-[#555] focus:outline-none focus:border-border-secondary"
              />
              <div className="flex justify-between text-xs">
                <button type="button" className="underline opacity-60 hover:opacity-100" onClick={() => { setStep("email"); setCode(""); setError(null); }}>
                  {t("cartPage.freakCard.changeEmail")}
                </button>
                <button type="button" disabled={left > 0 || busy} className="underline opacity-60 hover:opacity-100 disabled:no-underline disabled:opacity-40" onClick={() => void send()}>
                  {left > 0 ? t("cartPage.freakCard.resendIn", { s: left }) : t("cartPage.freakCard.resend")}
                </button>
              </div>
            </>
          )}
          {errorText && <p role="alert" className="text-xs text-[#ff6b6b]">{errorText}</p>}
          <a href={`${CARD_URL}/login.html?novo=1`} className="text-xs underline opacity-60 hover:opacity-100">
            {t("cartPage.freakCard.join")}
          </a>
        </div>
      )}
    </div>
  );
}
