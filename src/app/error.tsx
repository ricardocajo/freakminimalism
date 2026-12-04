"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";

// Same look as the 404 page: dark, with the site's own button style.
export default function Error({ reset }: { reset: () => void }) {
  const { t } = useTranslation();
  return (
    <section className="flex flex-col items-center justify-center gap-4 px-4 py-24 text-center">
      <h1 className="text-2xl font-bold glow-title">{t("errorPage.title")}</h1>
      <p className="max-w-md text-sm text-[#A1A1A1]">{t("errorPage.description")}</p>
      <div className="flex flex-wrap justify-center gap-2">
        <button
          type="button"
          onClick={() => reset()}
          className="flex items-center justify-center h-10 px-6 text-sm font-medium rounded-md bg-[#e5e1f2] text-black transition-all hover:bg-white"
        >
          {t("errorPage.retry")}
        </button>
        <Link
          href="/"
          className="flex items-center justify-center h-10 px-6 text-sm font-medium rounded-md border border-[#2E2E2E] bg-[#0C0C0C] transition-all hover:bg-[#1F1F1F] hover:border-[#454545]"
        >
          {t("notFound.button")}
        </Link>
      </div>
    </section>
  );
}
