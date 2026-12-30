"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { THREAD_COLORS } from "@/data/options";
import { resolveLang } from "@/libs/utils";

/** Thread colour of one embroidery: the design's own colours unless the customer opens the list and picks one. */
export function ThreadPicker({ value, onChange }: { value: string | undefined; onChange: (thread: string) => void }) {
  const { t, i18n } = useTranslation();
  const lang = resolveLang(i18n.language);
  const [open, setOpen] = useState(false);
  const chosen = THREAD_COLORS.find((c) => c.id === value);

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-3 text-xs">
        <span className="text-[#A1A1A1]">
          {t("customize.threadColor")}
          <span className="ml-2 text-white">{chosen ? chosen[lang] : t("customize.threadDesign")}</span>
        </span>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="shrink-0 py-1 text-cyan-300 underline-offset-2 hover:underline"
        >
          {t(open ? "help.close" : "customize.edit")}
        </button>
      </div>
      {open && (
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-pressed={!chosen}
            className={`rounded-full border px-3 py-1 text-xs ${chosen ? "border-border-primary" : "border-white bg-white text-black"}`}
            onClick={() => onChange("design")}
          >
            {t("customize.threadDesign")}
          </button>
          {THREAD_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              title={c[lang]}
              aria-label={c[lang]}
              aria-pressed={value === c.id}
              onClick={() => onChange(c.id)}
              className={`h-7 w-7 rounded-full border border-white/25 ${value === c.id ? "ring-2 ring-cyan-300 ring-offset-2 ring-offset-black" : ""}`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
