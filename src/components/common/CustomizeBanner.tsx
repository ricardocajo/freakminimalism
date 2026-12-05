"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { ArrowRight, ChevronRight } from "lucide-react";

// Points shoppers who want their own design to /customize. On phones it is a
// slim strip so the first product photos still show without scrolling; from
// md up it becomes a card with the embroidery photo and the three steps.

const IMAGE = "/images/customize-banner.webp";

export const CustomizeBanner = () => {
  const { t } = useTranslation();
  const steps = [t("customizeBanner.step1"), t("customizeBanner.step2"), t("customizeBanner.step3")];

  return (
    <>
      {/* Phones: one tappable row, ~80px tall. */}
      <Link
        href="/customize"
        className="md:hidden group flex items-center gap-3 p-2 pr-3 rounded-xl border border-cyan-400/30 bg-gradient-to-r from-cyan-500/15 via-black/60 to-black/60 shadow-[0_0_24px_rgba(34,211,238,0.12)] active:scale-[0.99] transition"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- small static asset, no optimisation needed */}
        <img src={IMAGE} alt="" width={64} height={64} className="w-16 h-16 rounded-lg object-cover shrink-0" />
        <span className="flex flex-col min-w-0">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
            {t("customizeBanner.eyebrow")}
          </span>
          <span className="text-sm font-semibold leading-snug">{t("customizeBanner.mobileTitle")}</span>
        </span>
        <ChevronRight className="w-5 h-5 ml-auto shrink-0 text-cyan-300 transition-transform group-hover:translate-x-0.5" aria-hidden />
      </Link>

      {/* Tablet and desktop: photo + text + steps + button. */}
      <Link
        href="/customize"
        className="hidden md:flex group items-stretch overflow-hidden rounded-2xl border border-cyan-400/25 bg-gradient-to-r from-black/80 via-black/70 to-cyan-950/50 shadow-[0_0_40px_rgba(34,211,238,0.10)] hover:border-cyan-300/50 transition-colors"
      >
        <div className="relative w-56 lg:w-64 shrink-0 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element -- small static asset, no optimisation needed */}
          <img
            src={IMAGE}
            alt={t("customizeBanner.imageAlt")}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-black/60" />
        </div>
        <div className="flex flex-1 items-center gap-8 p-6 lg:p-8">
          <div className="flex flex-col gap-3 min-w-0">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-cyan-300">
              {t("customizeBanner.eyebrow")}
            </span>
            <h2 className="text-2xl lg:text-3xl font-bold leading-tight">{t("customizeBanner.title")}</h2>
            <p className="text-sm text-[#A1A1A1] max-w-xl">{t("customizeBanner.subtitle")}</p>
            <ol className="flex flex-wrap gap-x-5 gap-y-1.5 mt-1 text-sm text-neutral-300">
              {steps.map((step, i) => (
                <li key={step} className="flex items-center gap-2">
                  <span className="flex items-center justify-center w-5 h-5 text-[11px] font-bold rounded-full bg-cyan-400/20 text-cyan-200">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </div>
          <span className="ml-auto shrink-0 inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-black bg-white rounded-full group-hover:bg-cyan-100 transition-colors">
            {t("customizeBanner.cta")}
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
          </span>
        </div>
      </Link>
    </>
  );
};
