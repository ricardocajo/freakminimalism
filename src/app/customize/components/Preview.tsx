"use client";

import Image from "next/image";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { type PrintArea, type PrintProfile, printAreaBox, printAreaMm } from "../data";

// Supplier photo with the chosen embroidery positions drawn on it as green
// boxes at their real size. Arrows (or ←/→ while the photo has focus) switch
// between front, side and back.

export function Preview({
  src,
  alt,
  loading,
  profile,
  size,
  areas,
  approxBack,
  canChangeView,
  viewLabel,
  onStep,
}: {
  src: string | null;
  alt: string;
  loading?: boolean;
  profile: PrintProfile;
  size: string;
  /** Positions on the side of the garment in the photo. */
  areas: PrintArea[];
  approxBack: boolean;
  canChangeView: boolean;
  viewLabel?: string;
  onStep: (delta: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <div>
      <div
        tabIndex={canChangeView ? 0 : undefined}
        aria-label={canChangeView ? t("customize.previewKeys") : undefined}
        onKeyDown={(e) => {
          if (!canChangeView) return;
          if (e.key === "ArrowLeft") onStep(-1);
          if (e.key === "ArrowRight") onStep(1);
        }}
        className="relative aspect-square overflow-hidden rounded-xl border border-border-primary bg-[#0a0a0a] flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/60"
        style={{ containerType: "inline-size" }}
      >
        {src ? (
          <Image
            src={src}
            alt={alt}
            width={600}
            height={600}
            quality={80}
            sizes="(max-width: 768px) 100vw, 45vw"
            className={`w-full h-full object-contain transition-[filter] duration-300 ${approxBack ? "blur-[3px] brightness-95" : ""}`}
          />
        ) : loading ? (
          <Loader2 className="w-6 h-6 animate-spin text-[#555]" aria-hidden />
        ) : (
          <span className="text-sm text-[#7F7F7F]">{t("customize.productImage")}</span>
        )}

        {areas.map((area) => {
          const box = printAreaBox(profile, area, size);
          const mm = printAreaMm(profile, area, size);
          // Small boxes (nape, chest S) can't fit the label: put it underneath.
          const labelInside = box.width >= 10 && box.height >= 7;
          return (
            <div
              key={area.id}
              aria-hidden="true"
              className="pointer-events-none absolute flex items-center justify-center bg-[#22ff22]/55 border-2 border-[#00c800] transition-all duration-300"
              style={{ left: `${box.left}%`, top: `${box.top}%`, width: `${box.width}%`, height: `${box.height}%` }}
            >
              <span
                className={`font-semibold leading-tight text-center whitespace-nowrap ${
                  labelInside
                    ? "text-black/80 px-0.5"
                    : "absolute top-full mt-1 left-1/2 -translate-x-1/2 rounded bg-black/75 px-1.5 py-0.5 text-[#7dff7d]"
                }`}
                style={{ fontSize: "clamp(8px, 2.4cqw, 14px)" }}
              >
                {mm.width}×{mm.height}
                {labelInside ? <br /> : " "}mm
              </span>
            </div>
          );
        })}

        {approxBack && (
          <span className="absolute top-2 right-2 rounded bg-black/75 px-2 py-1 text-[11px] text-white">
            {t("customize.approxBackBadge")}
          </span>
        )}
        {canChangeView && (
          <>
            <button
              type="button"
              onClick={() => onStep(-1)}
              className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2.5 text-white shadow-lg hover:bg-black"
              aria-label={t("customize.prevView")}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => onStep(1)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/70 p-2.5 text-white shadow-lg hover:bg-black"
              aria-label={t("customize.nextView")}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>
      {canChangeView && viewLabel ? <p className="mt-2 text-xs text-center text-[#A1A1A1]">{viewLabel}</p> : null}
    </div>
  );
}
