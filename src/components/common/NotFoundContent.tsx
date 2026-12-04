"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

export default function NotFoundContent() {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold glow-title">{t("notFound.title")}</h1>
      <p className="max-w-md text-sm text-[#A1A1A1]">{t("notFound.description")}</p>
      <Link
        href="/"
        className="flex items-center justify-center h-10 px-6 text-sm font-medium rounded-md border border-[#2E2E2E] bg-[#0C0C0C] transition-all hover:bg-[#1F1F1F] hover:border-[#454545]"
      >
        {t("notFound.button")}
      </Link>
    </section>
  );
}
