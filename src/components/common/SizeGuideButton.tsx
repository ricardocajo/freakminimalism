"use client";

import { useRef } from "react";
import Link from "next/link";
import { Ruler, X } from "lucide-react";
import { useTranslation } from "react-i18next";
import { SIZE_CHARTS } from "@/data/sizeCharts";

const linkStyle = "flex w-fit items-center gap-1.5 text-sm text-cyan-300 underline-offset-2 hover:underline";

/** Opens the size chart of a blank over the page, so the choices made so far aren't lost. */
export function SizeGuideButton({ blank }: { blank: string | undefined }) {
  const { t } = useTranslation();
  const dialog = useRef<HTMLDialogElement>(null);
  const chart = blank ? SIZE_CHARTS[blank] : undefined;
  const label = (
    <>
      <Ruler className="h-4 w-4" aria-hidden /> {t("customize.sizeGuide")}
    </>
  );

  if (!chart) {
    return (
      <Link href="/size-guide" target="_blank" className={linkStyle}>
        {label}
      </Link>
    );
  }

  const [category, garment] = chart.split("-");
  const garmentName = t(`sizeGuidePage.garments.${garment}`);
  const categoryName = t(`sizeGuidePage.categories.${category}`);
  return (
    <>
      <button type="button" className={linkStyle} onClick={() => dialog.current?.showModal()}>
        {label}
      </button>
      <dialog
        ref={dialog}
        aria-label={t("customize.sizeGuide")}
        onClick={(e) => e.target === dialog.current && dialog.current.close()}
        className="m-auto w-[min(94vw,900px)] rounded-xl border border-border-primary bg-background-secondary p-0 text-white backdrop:bg-black/80"
      >
        <div className="flex flex-col gap-3 p-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-semibold">
              {garmentName} · {categoryName}
            </h2>
            <button type="button" onClick={() => dialog.current?.close()} aria-label={t("help.close")} className="rounded p-2 hover:bg-white/10">
              <X className="h-5 w-5" />
            </button>
          </div>
          <p className="text-sm text-[#A1A1A1]">{t("sizeGuidePage.howToRead")}</p>
          <div className="overflow-x-auto rounded bg-white">
            {/* eslint-disable-next-line @next/next/no-img-element -- keeps Vercel's image optimisation quota for photos */}
            <img
              src={`/images/measurements/${chart}.png`}
              alt={t("sizeGuidePage.chartAlt", { garment: garmentName, category: categoryName })}
              loading="lazy"
              className="h-auto w-full min-w-[600px] object-contain"
            />
          </div>
        </div>
      </dialog>
    </>
  );
}
