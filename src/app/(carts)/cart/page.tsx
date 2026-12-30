"use client";

import { useCart, maxUnitsOf, unitsOfProduct } from "@/contexts/CartContext";
import { CUSTOM_DAYS, colorName, productOptions } from "@/data/options";
import { customDescriptionFor } from "@/app/customize/describe";
import { WhatsAppHelp } from "@/components/common/WhatsAppHelp";
import { isValidEmail } from "@/lib/email";
import { CartItem } from "@/contexts/CartContext";
import Link from "next/link";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useTranslation } from "react-i18next";
import { useMemo, useState } from "react";
import { ChevronDown, ShieldCheck } from "lucide-react";
import { getProduct, productHref } from "@/app/actions";
import { resolveLang } from "@/libs/utils";
import { FREE_SHIPPING_THRESHOLD_CENTS, formatPrice, isTestOnlyCart, shippingCentsFor, toCents } from "@/lib/shop";
import { readMemberCookie, clearMemberCookie, type FreakCardMember } from "@/lib/freakCard";

const ButtonCheckout = dynamic(
  () => import("@/components/cart/ButtonCheckout"),
  {
    ssr: false,
    loading: () => <CheckoutPlaceholder />,
  }
);

function CheckoutPlaceholder() {
  const { t } = useTranslation();
  return (
    <p className="flex items-center justify-center w-full h-full text-sm">
      {t("cartPage.checkout")}
    </p>
  );
}

// Promo codes are uppercase alphanumeric, 3-20 chars — reject anything else before hitting the API.
const PROMO_RE = /^[A-Z0-9]{3,20}$/;

export default function CartPage() {
  const { cart, removeFromCart, decrementQuantity, addToCart, total, hydrated } = useCart();
  const { t, i18n } = useTranslation();
  const [promoCode, setPromoCode] = useState<string>("");
  const [freakCardEmail, setFreakCardEmail] = useState<string>("");
  const emailInvalid = freakCardEmail !== "" && !isValidEmail(freakCardEmail);
  // Shown once the field loses focus, not on every keystroke while typing.
  const [emailTouched, setEmailTouched] = useState(false);
  const showEmailError = emailInvalid && emailTouched;
  // Signed-in FREAK CARD member, if the card app left an identity cookie on the
  // shared parent domain. Lets us attribute points without asking them to retype.
  // Read once the page is hydrated (no cookies on the server render).
  const cookieMember = useMemo<FreakCardMember | null>(
    () => (hydrated ? readMemberCookie() : null),
    [hydrated],
  );
  const [forgotMember, setForgotMember] = useState(false);
  // The promo and FREAK CARD fields fold into one-line rows so the fixed
  // checkout panel stays short on phones.
  const [promoOpen, setPromoOpen] = useState(false);
  const [cardOpen, setCardOpen] = useState(false);
  const member = forgotMember ? null : cookieMember;

  const price = (eur: number) => formatPrice(eur, i18n.language);
  // "Preto" or "Preto · linha Dourado" when the thread colour was chosen.
  const variantLabel = (item: CartItem) => {
    const lang = resolveLang(i18n.language);
    const product = getProduct(item._id);
    const opts = product ? productOptions(product) : undefined;
    const color = colorName(opts?.colors.find((c) => c.id === item.color), item.color, lang, t);
    if (!item.threadColor) return color;
    const thread = colorName(opts?.threadColors.find((c) => c.id === item.threadColor), item.threadColor, lang, t);
    return `${color} · ${t("productDetails.thread")} ${thread}`;
  };
  // Size | colour, or for a customised piece its description (colour, size, positions).
  const variantRow = (item: CartItem) =>
    item.custom ? (
      <div className="text-xs text-[#A1A1A1] leading-snug">
        {customDescriptionFor(item.custom, t, resolveLang(i18n.language))}
        {CUSTOM_DAYS ? <span className="block text-[#7F7F7F]">{t("customize.leadTime", { days: CUSTOM_DAYS })}</span> : null}
      </div>
    ) : (
      <>
        <div className="text-sm pr-2.5 border-r">{t(`sizes.${item.size}`, { defaultValue: item.size })}</div>
        <div className="text-sm pl-2.5">{variantLabel(item)}</div>
      </>
    );
  // Same rule as the checkout route, so this total is what Stripe charges.
  const ships = cart.length > 0 && !isTestOnlyCart(cart.map((i) => i._id));
  const shipping = ships ? shippingCentsFor(toCents(total)) / 100 : 0;
  const missingForFree = ships && shipping > 0 ? (FREE_SHIPPING_THRESHOLD_CENTS - toCents(total)) / 100 : 0;

  const forgetMember = () => {
    clearMemberCookie();
    setForgotMember(true);
  };

  // Avoid flashing "empty cart" before CartContext has read localStorage.
  if (!hydrated) {
    return (
      <div className="pt-12 flex items-center justify-center min-h-[40vh]">
        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin opacity-40" />
      </div>
    );
  }

  return (
    <div className="pt-12 pb-8">
      <h2 className="mb-5 text-xl font-bold sm:text-2xl mx-auto text-center glow-title">{t('cartPage.title')}</h2>
      <div className="grid gap-x-3.5 gap-y-6 sm:gap-y-9 grid-cols-1 sm:grid-cols-auto-fill-250 max-w-2xl mx-auto">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center w-full h-[calc(100vh-500px)] gap-4 max-w-2xl mx-auto px-4">
            <h1 className="mb-6 text-4xl font-bold">{t('cartPage.empty.title')}</h1>
            <p className="mb-4 text-lg">{t('cartPage.empty.description')}</p>
            <Link
              href="/"
              className="flex font-medium items-center bg-[#0C0C0C] justify-center text-sm min-w-[160px] max-w-[160px] h-[40px] px-[10px] rounded-md border border-solid border-[#2E2E2E] transition-all hover:bg-[#1F1F1F] hover:border-[#454545]"
            >
              {t('cartPage.empty.button')}
            </Link>
          </div>
        ) : (
          cart.map((item: CartItem) => {
            // The stored name is whatever language was active when it was added;
            // read it from the catalogue so it follows the language and renames.
            const name = item.custom
              ? t(item.custom.kind === "patch" ? "cartPage.customPatch" : "cartPage.customGarment", {
                  model: item.custom.kind === "garment" ? t(`customize.names.${item.custom.model}`, { defaultValue: item.custom.model }) : "",
                })
              : getProduct(item._id)?.translations[resolveLang(i18n.language)].name ?? item.name;
            const href = item.custom ? "/customize" : productHref(item._id);
            return (
            <div
              key={`${item._id}|${item.color}|${item.size}|${item.threadColor ?? ""}`}
              className="flex justify-between border border-solid border-border-primary rounded-md overflow-hidden flex-row sm:flex-col"
            >
              <Link
                href={href}
                className="w-6/12 sm:w-full hover:scale-105 transition-all"
              >
                <div className="relative w-full h-32 sm:h-48">
                  <Image
                    src={item.image}
                    alt={name}
                    className="object-cover brightness-90"
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                </div>
              </Link>
              <div className="w-6/12 sm:w-full flex justify-between flex-col gap-2.5 p-3.5 bg-background-secondary z-10">
                <div className="flex justify-between w-full">
                  <Link href={href} className="w-10/12">
                    <h2 className="text-sm font-semibold line-clamp-2">{name}</h2>
                  </Link>
                  <button
                    aria-label={t("cartPage.remove")}
                    onClick={() => removeFromCart(item)}
                    className="transition-all hover:text-white"
                  >
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 15 15"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      className="text-[#A1A1A1]"
                    >
                      <path
                        d="M11.7816 4.03157C12.0062 3.80702 12.0062 3.44295 11.7816 3.2184C11.5571 2.99385 11.193 2.99385 10.9685 3.2184L7.50005 6.68682L4.03164 3.2184C3.80708 2.99385 3.44301 2.99385 3.21846 3.2184C2.99391 3.44295 2.99391 3.80702 3.21846 4.03157L6.68688 7.49999L3.21846 10.9684C2.99391 11.193 2.99391 11.557 3.21846 11.7816C3.44301 12.0061 3.80708 12.0061 4.03164 11.7816L7.50005 8.31316L10.9685 11.7816C11.193 12.0061 11.5571 12.0061 11.7816 11.7816C12.0062 11.557 12.0062 11.193 11.7816 10.9684L8.31322 7.49999L11.7816 4.03157Z"
                        fill="currentColor"
                        fillRule="evenodd"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>
                </div>
                {item.discountPrice && (
                  <span className="flex items-center justify-center px-2 py-1 text-xs font-semibold text-white bg-[#E53E3E] rounded-full">
                    -{Math.round(((item.price - item.discountPrice) / item.price) * 100)}%
                  </span>
                )}
                {item.discountPrice ? (
                  <div className="flex items-center gap-1">
                    <span className="text-sm line-through text-[#A1A1A1]">{price(item.price * item.quantity)}</span>
                    <span className="text-sm font-semibold">{price(item.discountPrice * item.quantity)}</span>
                  </div>
                ) : (
                  <div className="text-sm">{price(item.price * item.quantity)}</div>
                )}
                <div className="flex sm:hidden">{variantRow(item)}</div>
                <div className="flex items-center justify-between sm:hidden">
                  <div className="flex bg-black w-min">
                    <button
                      aria-label={t("cartPage.decrease")}
                      onClick={() => decrementQuantity(item)}
                      className="flex items-center justify-center w-8 h-8 p-2 border border-solid rounded-l text-[#A1A1A1] transition-all hover:text-white border-border-primary"
                    >
                      -
                    </button>
                    <span className="flex items-center justify-center w-8 h-8 p-2 text-sm border-solid border-y border-border-primary">
                      {item.quantity}
                    </span>
                    <button
                      aria-label={t("cartPage.increase")}
                      onClick={() => addToCart(item)}
                      disabled={unitsOfProduct(cart, item._id) >= maxUnitsOf(item._id, item)}
                      title={unitsOfProduct(cart, item._id) >= maxUnitsOf(item._id, item) ? t("cart.limit_reached") : undefined}
                      className="flex items-center justify-center w-8 h-8 p-2 border border-solid rounded-r text-[#A1A1A1] transition-all hover:text-white border-border-primary disabled:opacity-40 disabled:hover:text-[#A1A1A1]"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="items-center justify-between hidden sm:flex">
                  <div className="flex bg-black w-min">
                    <button
                      aria-label={t("cartPage.decrease")}
                      onClick={() => decrementQuantity(item)}
                      className="flex items-center justify-center w-8 h-8 p-2 border border-solid rounded-l text-[#A1A1A1] transition-all hover:text-white border-border-primary"
                    >
                      -
                    </button>
                    <span className="flex items-center justify-center w-8 h-8 p-2 text-sm border-solid border-y border-border-primary">
                      {item.quantity}
                    </span>
                    <button
                      aria-label={t("cartPage.increase")}
                      onClick={() => addToCart(item)}
                      disabled={unitsOfProduct(cart, item._id) >= maxUnitsOf(item._id, item)}
                      title={unitsOfProduct(cart, item._id) >= maxUnitsOf(item._id, item) ? t("cart.limit_reached") : undefined}
                      className="flex items-center justify-center w-8 h-8 p-2 border border-solid rounded-r text-[#A1A1A1] transition-all hover:text-white border-border-primary disabled:opacity-40 disabled:hover:text-[#A1A1A1]"
                    >
                      +
                    </button>
                  </div>
                  <div className="flex">{variantRow(item)}</div>
                </div>
              </div>
            </div>
            );
          })
        )}
      </div>
      {/* Sticky, not fixed: it rides along while the items scroll, then settles
        * under the last one so the footer is never hidden behind it. */}
        {cart.length > 0 && (
        <div className="sticky bottom-[calc(1rem+env(safe-area-inset-bottom))] mt-8 mx-auto w-[92%] z-10 sm:w-[420px] rounded-xl overflow-hidden flex flex-col bg-black border border-solid border-border-primary h-min shadow-[0_-8px_30px_rgba(0,0,0,0.6)]">
          <div className="border-b border-border-primary bg-background-secondary">
            <button
              type="button"
              onClick={() => setPromoOpen((o) => !o)}
              aria-expanded={promoOpen || !!promoCode}
              className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-sm text-left hover:bg-white/5 transition-colors"
            >
              <span>{t('cartPage.promo.label')}</span>
              <span className="flex items-center gap-2 text-[#A1A1A1]">
                {promoCode && !promoOpen ? <span className="text-white font-medium">{promoCode}</span> : null}
                <ChevronDown className={`w-4 h-4 transition-transform ${promoOpen ? "rotate-180" : ""}`} aria-hidden />
              </span>
            </button>
            {promoOpen && (
              <div className="px-3.5 pb-3">
                <input
                  type="text"
                  value={promoCode}
                  onChange={(e) => {
                    const v = e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20);
                    setPromoCode(v);
                  }}
                  placeholder={t('cartPage.promo.placeholder')}
                  autoFocus
                  autoCapitalize="characters"
                  className="w-full bg-transparent border border-border-primary rounded px-3 py-2 text-base sm:text-sm placeholder:text-[#777] focus:outline-none focus:border-border-secondary"
                  aria-label={t('cartPage.promo.ariaLabel')}
                />
              </div>
            )}
          </div>
          {member ? (
            <div className="flex items-center gap-2 px-3.5 py-3 border-b border-border-primary bg-background-secondary">
              <span className="text-sm flex-1 min-w-0">
                {t('cartPage.freakCard.earningAs')}
                <span className="opacity-70 break-all">{member.email}</span>
              </span>
              <button
                type="button"
                onClick={forgetMember}
                className="text-xs underline opacity-60 hover:opacity-100 whitespace-nowrap"
              >
                {t('cartPage.freakCard.notMe')}
              </button>
            </div>
          ) : (
            <div className="border-b border-border-primary bg-background-secondary">
              <button
                type="button"
                onClick={() => setCardOpen((o) => !o)}
                aria-expanded={cardOpen}
                className="flex w-full items-center justify-between gap-2 px-3.5 py-3 text-sm text-left hover:bg-white/5 transition-colors"
              >
                <span>{t('cartPage.freakCard.question')}</span>
                <span className="flex items-center gap-2 text-[#A1A1A1] min-w-0">
                  {freakCardEmail && !cardOpen ? <span className="truncate text-white">{freakCardEmail}</span> : null}
                  <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${cardOpen ? "rotate-180" : ""}`} aria-hidden />
                </span>
              </button>
              {(cardOpen || showEmailError) && (
                <div className="flex flex-col gap-1.5 px-3.5 pb-3">
                  <input
                    type="email"
                    value={freakCardEmail}
                    onChange={(e) => setFreakCardEmail(e.target.value.trim().toLowerCase())}
                    placeholder={t('cartPage.freakCard.placeholder')}
                    autoFocus={cardOpen}
                    className="w-full bg-transparent border border-border-primary rounded px-3 py-2 text-base sm:text-sm placeholder:text-[#777] focus:outline-none focus:border-border-secondary"
                    aria-label={t('cartPage.freakCard.ariaLabel')}
                    autoComplete="email"
                    inputMode="email"
                    onBlur={() => setEmailTouched(true)}
                    aria-invalid={showEmailError}
                    aria-describedby={showEmailError ? "fc-email-error" : undefined}
                  />
                  {showEmailError && (
                    <p id="fc-email-error" className="text-xs text-[#ff6b6b]">
                      {t("cartPage.emailInvalid")}
                    </p>
                  )}
                  <a
                    href="https://cliente.freak-minimalism.com/login.html"
                    className="text-xs underline opacity-60 hover:opacity-100"
                  >
                    {t('cartPage.freakCard.signIn')}
                  </a>
                </div>
              )}
            </div>
          )}
          <div className="flex">
            <div className="flex flex-col p-2.5 justify-center w-1/2 gap-2 text-center">
              <div className="flex gap-2.5 justify-center text-sm">
                <span>{t('cartPage.total.label')}</span>
                <span className="font-semibold">{price(total + shipping)}</span>
              </div>
              <span className="text-xs text-[#A1A1A1]">
                {!ships
                  ? t('cartPage.total.vatOnly')
                  : shipping
                    ? t('cartPage.total.includes', { shipping: price(shipping) })
                    : t('cartPage.total.freeShipping')}
              </span>
              {missingForFree > 0 ? (
                <span className="text-xs text-emerald-400">
                  {t('cartPage.total.missingForFree', { amount: price(missingForFree) })}
                </span>
              ) : null}
            </div>
            <div className="w-1/2 border-l border-solid bg-background-secondary border-border-primary">
              <ButtonCheckout
                cartItems={cart}
                promoCode={promoCode && PROMO_RE.test(promoCode) ? promoCode : undefined}
                freakCardEmail={member?.email || freakCardEmail || undefined}
                freakCardUserId={member?.id}
                disabled={!member && emailInvalid}
              />
            </div>
          </div>
        </div>
        )}
        {cart.length > 0 && (
          <Link href="/safe-shopping" className="mx-auto mt-6 flex w-fit items-center gap-2 text-sm text-[#A1A1A1] underline-offset-2 hover:text-white hover:underline">
            <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" aria-hidden />
            {t("cartPage.secure")}
          </Link>
        )}
        {cart.length > 0 && <WhatsAppHelp message="Olá, preciso de ajuda para terminar a minha encomenda no site." className="mt-4" />}
    </div>
  );
}
