"use client";

import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { CheckCircle2, FileText, Loader2, Upload, X } from "lucide-react";
import { DESIGN_ACCEPT, checkDesignFile, uploadDesign } from "@/lib/designUploads";

// Drop zone for one design file. Uploads straight away and reports the
// storage path; shows a thumbnail (or a file icon for PDF) once done.

export interface DesignFile {
  path: string;
  name: string;
  /** Object URL for image previews; absent for PDFs. */
  preview?: string;
}

export function DesignDrop({
  value,
  onChange,
  compact,
  missing,
}: {
  value: DesignFile | null;
  onChange: (file: DesignFile | null) => void;
  compact?: boolean;
  /** Message to show when the customer tried to go on without a design. */
  missing?: string;
}) {
  const { t } = useTranslation();
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  const start = async (file: File | undefined) => {
    if (!file) return;
    const problem = checkDesignFile(file);
    if (problem) {
      setError(t(`customize.upload.${problem}`));
      return;
    }
    setError(null);
    setProgress(0);
    try {
      const path = await uploadDesign(file, setProgress);
      onChange({ path, name: file.name, preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined });
    } catch {
      setError(t("customize.upload.failed"));
    } finally {
      setProgress(null);
    }
  };

  if (value) {
    return (
      <div className="flex items-center gap-3 rounded-lg border border-emerald-500/40 bg-emerald-500/10 p-2.5">
        {value.preview ? (
          // eslint-disable-next-line @next/next/no-img-element -- local object URL
          <img src={value.preview} alt="" className="h-12 w-12 shrink-0 rounded object-contain bg-white/5" />
        ) : (
          <FileText className="h-10 w-10 shrink-0 text-emerald-300" aria-hidden />
        )}
        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-200">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden /> {t("customize.upload.done")}
          </p>
          <p className="truncate text-xs text-[#A1A1A1]">{value.name}</p>
        </div>
        <button
          type="button"
          onClick={() => onChange(null)}
          className="rounded p-1.5 text-[#A1A1A1] hover:bg-white/10 hover:text-white"
          aria-label={t("customize.upload.remove")}
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          start(e.dataTransfer.files[0]);
        }}
        disabled={progress !== null}
        className={`flex w-full items-center gap-3 rounded-lg border border-dashed px-3 text-left transition-colors ${
          compact ? "py-2.5" : "py-4"
        } ${over ? "border-cyan-300 bg-cyan-400/10" : missing ? "border-amber-400 bg-amber-400/10" : "border-white/25 hover:border-cyan-300/70 hover:bg-white/5"}`}
      >
        {progress !== null ? (
          <Loader2 className="h-5 w-5 shrink-0 animate-spin text-cyan-300" aria-hidden />
        ) : (
          <Upload className="h-5 w-5 shrink-0 text-cyan-300" aria-hidden />
        )}
        <span className="flex flex-col">
          <span className="text-sm font-medium">
            {progress !== null ? t("customize.upload.uploading", { pct: Math.round(progress * 100) }) : t("customize.upload.cta")}
          </span>
          <span className="text-xs text-[#7F7F7F]">{t("customize.upload.hint")}</span>
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept={DESIGN_ACCEPT}
        className="hidden"
        onChange={(e) => {
          start(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {error ? <p className="mt-1.5 text-xs text-red-400">{error}</p> : null}
      {missing && !error ? <p role="alert" className="mt-1.5 text-sm text-amber-300">{missing}</p> : null}
    </div>
  );
}
