"use client";

import Link from "next/link";
import { CreditCard, MessageCircle, Palette, Receipt, ShieldCheck, Truck } from "lucide-react";
import { useTranslation } from "react-i18next";
import { WhatsAppHelp } from "@/components/common/WhatsAppHelp";

const TOPICS = [
  { key: "payment", icon: CreditCard },
  { key: "price", icon: Receipt },
  { key: "delivery", icon: Truck },
  { key: "design", icon: Palette },
  { key: "problem", icon: MessageCircle },
  { key: "privacy", icon: ShieldCheck },
] as const;

export default function SafeShoppingPage() {
  const { t } = useTranslation();
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10 px-4 py-8">
      <header className="space-y-3">
        <h1 className="glow-title text-3xl font-bold">{t("safeShopping.title")}</h1>
        <p className="max-w-2xl text-lg text-[#A1A1A1]">{t("safeShopping.intro")}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2">
        {TOPICS.map(({ key, icon: Icon }) => (
          <section key={key} className="flex gap-4 rounded-lg border border-border-primary bg-background-secondary p-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-primary bg-[#0C0C0C]">
              <Icon className="h-5 w-5" strokeWidth={1.5} aria-hidden />
            </div>
            <div className="flex flex-col gap-1.5">
              <h2 className="font-semibold">{t(`safeShopping.${key}.title`)}</h2>
              <p className="text-sm text-[#A1A1A1]">{t(`safeShopping.${key}.text`)}</p>
              {key === "delivery" ? (
                <Link href="/delivery" className="text-sm text-cyan-300 underline-offset-2 hover:underline">
                  {t("safeShopping.delivery.link")}
                </Link>
              ) : null}
            </div>
          </section>
        ))}
      </div>

      <WhatsAppHelp message="Olá, tenho uma dúvida antes de comprar no site." />
    </div>
  );
}
