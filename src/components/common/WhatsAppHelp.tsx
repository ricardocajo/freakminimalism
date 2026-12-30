"use client";

import { MessageCircle } from "lucide-react";
import { useTranslation } from "react-i18next";
import { whatsappHref } from "@/lib/whatsapp";

/** Help button that opens a WhatsApp chat; `message` is read by the shop, so it stays Portuguese. */
export function WhatsAppHelp({ message, className = "" }: { message: string; className?: string }) {
  const { t } = useTranslation();
  return (
    <a
      href={whatsappHref(message)}
      target="_blank"
      rel="noopener noreferrer"
      className={`mx-auto flex w-fit items-center gap-2 rounded-full border border-emerald-500/40 bg-black/70 px-4 py-2.5 text-sm font-medium text-emerald-300 transition hover:bg-emerald-500/10 ${className}`}
    >
      <MessageCircle className="h-4 w-4 shrink-0" aria-hidden />
      {t("help.whatsapp")}
    </a>
  );
}
