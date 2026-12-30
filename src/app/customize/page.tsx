"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, Check, MessageCircle, Minus, Plus, ShoppingBag } from "lucide-react";
import type { CustomSpec, CartItem } from "@/types/types";
import { useCart } from "@/contexts/CartContext";
import { SizeGuideButton } from "@/components/common/SizeGuideButton";
import { WhatsAppHelp } from "@/components/common/WhatsAppHelp";
import { CUSTOM_DAYS, garmentColorName } from "@/data/options";
import { formatPrice } from "@/lib/shop";
import { whatsappHref } from "@/lib/whatsapp";
import { resolveLang } from "@/libs/utils";
import {
  CATEGORIES,
  type Category,
  type PrintArea,
  type PrintSide,
  type Subcategory,
  densityOptions,
  printAreaMm,
  printProfileFor,
} from "./data";
import { MAX_CUSTOM_GARMENTS, MAX_PATCHES_QUOTE, blankIdFor, priceCustom, sellableColors, sizesForModel, startingPriceCents } from "./pricing";
import { customDescription, customName } from "./describe";
import { useGarmentPhotos } from "./useGarmentPhotos";
import { Preview } from "./components/Preview";
import { DesignDrop, type DesignFile } from "./components/DesignDrop";
import { ThreadPicker } from "./components/ThreadPicker";
import { type AreaChoice, type Draft, readDraft, saveDraft } from "./draft";
import { sizeHintKey } from "./sizeHint";

// Personalizar: a guided order in four steps. Garments: piece → colour & size
// → embroidery (positions + design files) → summary. Patches: piece → size →
// design → summary. A priced selection goes to the cart and Stripe; anything
// not priced yet (pricing.ts) ends in a WhatsApp order instead. Names sent to
// the shop stay Portuguese; the page translates them only for display.

type Step = 0 | 1 | 2 | 3;
type Flow = "garment" | "patch";
/** What still has to be chosen before leaving a step. */
type Missing = "size" | "color" | "design" | "patchSize";

const PATCH_PRESETS_MM = [50, 80, 100];

const GARMENT_CATEGORIES = CATEGORIES.filter((c) => c.subcategories.length > 0);
const PATCH_PHOTO = "/images/customize-banner.webp";

const dirsOf = (sub: Subcategory | null) => {
  const [, cat, model] = sub?.path.split("/").filter(Boolean) ?? [];
  return { cat, model };
};

const modelStartCents = (category: Category, sub: Subcategory) => {
  const { cat, model } = dirsOf(sub);
  const densities = densityOptions(cat, model).map((d) => d.value);
  return startingPriceCents(category.name, sub.name, densities.length ? densities : [undefined]);
};

const categoryStartCents = (category: Category) => {
  const prices = category.subcategories.map((s) => modelStartCents(category, s)).filter((c): c is number => c !== null);
  return prices.length ? Math.min(...prices) : null;
};

const stepFromUrl = (): Step => {
  const step = Number(new URLSearchParams(window.location.search).get("step"));
  return step === 1 || step === 2 || step === 3 ? step : 0;
};

const noopSubscribe = () => () => {};

export default function CustomizePage() {
  // The saved order only exists in the browser: render empty first, then restart from it.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  return <Customizer key={String(hydrated)} draft={hydrated ? readDraft() : null} />;
}

function Customizer({ draft }: { draft: Draft | null }) {
  const { t, i18n } = useTranslation();
  const lang = resolveLang(i18n.language);
  const router = useRouter();
  const { addToCart } = useCart();
  const price = (cents: number) => formatPrice(cents / 100, i18n.language);
  const nameLabel = (name: string) => t(`customize.names.${name}`, { defaultValue: name });
  const sizeLabel = (size: string) => t(`sizes.${size}`, { defaultValue: size });
  const areaName = (area: PrintArea) => t(`customize.areas.${area.id}`, { defaultValue: area.label });
  const sideLabel = (side: PrintSide) => t(`customize.sides.${side}`, { defaultValue: side });

  const [flow, setFlow] = useState<Flow>(draft?.flow ?? "garment");
  const [requestedStep, setRequestedStep] = useState<Step>(() => (draft ? stepFromUrl() : 0));
  const [category, setCategory] = useState<Category | null>(draft?.category ?? null);
  const [sub, setSub] = useState<Subcategory | null>(draft?.sub ?? null);
  const [density, setDensity] = useState<string | null>(draft?.density ?? null);
  const [size, setSize] = useState<string | null>(draft?.size ?? null);
  const [areas, setAreas] = useState<Partial<Record<PrintSide, AreaChoice>>>(draft?.areas ?? {});
  // The customer has no design file at hand: the order ends on WhatsApp.
  const [designLater, setDesignLater] = useState(draft?.designLater ?? false);
  const [notes, setNotes] = useState(draft?.notes ?? "");
  const [quantity, setQuantity] = useState(draft?.quantity ?? 1);
  const [patch, setPatch] = useState(draft?.patch ?? { width: "", height: "", design: null as DesignFile | null });
  const [showMissing, setShowMissing] = useState(false);
  const missingRef = useRef<HTMLDivElement>(null);
  const modelsRef = useRef<HTMLDivElement>(null);
  const topRef = useRef<HTMLDivElement>(null);

  const { cat, model } = dirsOf(sub);
  const profile = printProfileFor(cat, model);
  const sizes = sizesForModel(category?.name ?? "", sub?.name ?? "", density ?? undefined, profile);
  const densities = densityOptions(cat, model);
  // Only the colours the shop can get for this blank (e.g. supplier codes without a name are left out).
  const sellable = category && sub ? sellableColors(category.name, sub.name, density ?? undefined) : null;
  const photos = useGarmentPhotos(flow === "garment" ? sub : null, density, { sellable, initialColor: draft?.color ?? null });
  const { colorOptions } = photos;
  const chosenAreas = (["Frente", "Trás"] as PrintSide[])
    .map((side) => areas[side])
    .filter((a): a is AreaChoice => !!a)
    .map((choice) => ({ choice, area: profile.areas.find((a) => a.id === choice.areaId)! }))
    .filter((x) => x.area);
  const effectiveSize = size && sizes.includes(size) ? size : sizes.length === 1 ? sizes[0] : null;
  const previewSize = effectiveSize ?? sizes.find((s) => s === "M" || s === "8 anos") ?? sizes[Math.floor((sizes.length - 1) / 2)];

  // What would be ordered, and its price (null when not priced yet).
  const buildSpec = (): CustomSpec | null => {
    if (flow === "patch") {
      const w = Number(patch.width);
      const h = Number(patch.height);
      if (!Number.isInteger(w) || !Number.isInteger(h) || w < 10 || h < 10 || w > 300 || h > 300) return null;
      return {
        kind: "patch",
        widthMm: w,
        heightMm: h,
        ...(patch.design ? { designPath: patch.design.path } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      };
    }
    if (!category || !sub || !photos.colorLabel || !effectiveSize || chosenAreas.length === 0) return null;
    return {
      kind: "garment",
      category: category.name,
      model: sub.name,
      ...(densities.length && density ? { density } : {}),
      color: photos.colorLabel,
      size: effectiveSize,
      areas: chosenAreas.map(({ choice }) => ({
        areaId: choice.areaId,
        ...(choice.design ? { designPath: choice.design.path } : {}),
        ...(choice.thread ? { thread: choice.thread } : {}),
      })),
      ...(notes.trim() ? { notes: notes.trim() } : {}),
    };
  };
  const spec = buildSpec();
  const priced = spec ? priceCustom(spec, quantity) : null;
  const designsReady =
    flow === "patch" ? !!patch.design : chosenAreas.length > 0 && chosenAreas.every(({ choice }) => !!choice.design);
  const canBuyOnline = !!priced && designsReady;

  // Step rules --------------------------------------------------------------
  const stepMissing: (Missing | null)[] =
    flow === "patch"
      ? [null, spec ? null : "patchSize", designsReady || designLater ? null : "design", null]
      : [
          null,
          !effectiveSize ? "size" : photos.colorLabel || photos.loading ? null : "color",
          chosenAreas.length > 0 && (designsReady || designLater) ? null : "design",
          null,
        ];
  const pieceChosen = flow === "patch" || !!sub;
  const stepNames =
    flow === "patch"
      ? [t("customize.steps.piece"), t("customize.steps.size"), t("customize.steps.design"), t("customize.steps.summary")]
      : [t("customize.steps.piece"), t("customize.steps.look"), t("customize.steps.embroidery"), t("customize.steps.summary")];
  const canGoTo = (target: number) => target === 0 || (pieceChosen && stepMissing.slice(0, target).every((m) => !m));
  const step: Step = canGoTo(requestedStep) ? requestedStep : 0;
  const missing = showMissing ? stepMissing[step] : null;
  const scrollToTop = () =>
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));

  // One history entry per step, so the phone's back button goes back a step.
  const openStep = (target: Step) => {
    setShowMissing(false);
    if (target < step) {
      window.history.go(target - step);
      return;
    }
    for (let next = step + 1; next <= target; next++) window.history.pushState(null, "", `/customize?step=${next}`);
    setRequestedStep(target);
    scrollToTop();
  };
  const goTo = (target: number) => {
    if (target !== step && target >= 0 && target <= 3 && canGoTo(target)) openStep(target as Step);
  };
  const goNext = () => {
    if (stepMissing[step]) {
      setShowMissing(true);
      requestAnimationFrame(() => missingRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }));
      return;
    }
    goTo(step + 1);
  };

  useEffect(() => {
    const onPopState = () => {
      setShowMissing(false);
      setRequestedStep(stepFromUrl());
      requestAnimationFrame(() => topRef.current?.scrollIntoView({ block: "start" }));
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  const color = photos.colorLabel ?? draft?.color ?? null;
  useEffect(() => {
    // Nothing chosen yet, e.g. the empty first render, which must not replace a saved order.
    if (flow === "garment" && !sub) return;
    saveDraft({ flow, category, sub, density, color, size, areas, designLater, notes, quantity, patch });
  }, [flow, category, sub, density, color, size, areas, designLater, notes, quantity, patch]);

  // Choices -------------------------------------------------------------------
  // Coming back from patches (up to 1000 for a quote), keep the quantity within the garment limit.
  const clampForGarments = () => setQuantity((q) => Math.min(q, MAX_CUSTOM_GARMENTS));
  const chooseCategory = (c: Category) => {
    setFlow("garment");
    clampForGarments();
    setCategory(c);
    if (c.subcategories.length === 1) chooseModel(c, c.subcategories[0]);
    requestAnimationFrame(() => modelsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const chooseModel = (c: Category, s: Subcategory) => {
    if (s !== sub) {
      const d = dirsOf(s);
      setDensity(densityOptions(d.cat, d.model)[0]?.value ?? null);
      setSize(null);
      // Start with the first position (the smallest and cheapest), so there is always one.
      const [first] = printProfileFor(d.cat, d.model).areas;
      setAreas({ [first.side]: { areaId: first.id, design: areas[first.side]?.design ?? null } });
    }
    setCategory(c);
    setSub(s);
    setFlow("garment");
    clampForGarments();
    openStep(1);
  };
  const choosePatches = () => {
    setFlow("patch");
    setCategory(null);
    setSub(null);
    openStep(1);
  };
  const chooseArea = (area: PrintArea) => {
    // Keep an already uploaded design when switching position on the same side.
    setAreas((prev) => ({
      ...prev,
      [area.side]: { areaId: area.id, design: prev[area.side]?.design ?? null, thread: prev[area.side]?.thread },
    }));
    photos.showSide(area.side);
  };
  const removeArea = (side: PrintSide) => {
    setAreas((prev) => ({ ...prev, [side]: undefined }));
    photos.showSide(side === "Frente" ? "Trás" : "Frente");
  };
  const positionName = (choice: AreaChoice) => areaName(profile.areas.find((a) => a.id === choice.areaId)!);
  const updateArea = (side: PrintSide, patchArea: Partial<AreaChoice>) =>
    setAreas((prev) => (prev[side] ? { ...prev, [side]: { ...prev[side]!, ...patchArea } } : prev));

  // Ordering ------------------------------------------------------------------
  const maxQty = flow === "patch" ? MAX_PATCHES_QUOTE : MAX_CUSTOM_GARMENTS;
  const addItem = (goToCart: boolean) => {
    if (!spec || !canBuyOnline) return;
    const item: CartItem = {
      _id: `custom:${crypto.randomUUID()}`,
      name: customName(spec),
      price: priced!.unitCents / 100,
      color: spec.kind === "garment" ? spec.color : "",
      size: spec.kind === "garment" ? spec.size : `${spec.widthMm} × ${spec.heightMm} mm`,
      image: (flow === "garment" && photos.src) || PATCH_PHOTO,
      quantity,
      custom: spec,
    };
    if (!addToCart(item, quantity)) {
      toast.error(t("customize.addFailed"));
      return;
    }
    if (goToCart) router.push("/cart");
    else toast.success(t("customize.added"), { action: { label: t("customize.viewCart"), onClick: () => router.push("/cart") } });
  };

  const whatsappOrder = () => {
    const lines: string[] = [];
    if (spec?.kind === "patch") {
      lines.push("Olá, gostaria de encomendar patches personalizados:", "", `Tamanho: ${customDescription(spec)}`, `Quantidade: ${quantity}`);
      if (spec.designPath) lines.push(`Design carregado no site: ${spec.designPath}`);
    } else if (spec?.kind === "garment") {
      const densityLabel = densities.find((d) => d.value === spec.density)?.label;
      lines.push(
        "Olá, gostaria de encomendar um artigo personalizado:",
        "",
        `Categoria: ${spec.category}`,
        `Modelo: ${spec.model}`,
        ...(densityLabel ? [`Densidade: ${densityLabel}`] : []),
        `Cor: ${spec.color}`,
        `Tamanho: ${spec.size}`,
        `Quantidade: ${quantity}`,
        ...chosenAreas.map(({ area, choice }) => {
          const mm = printAreaMm(profile, area, spec.size);
          return `Bordado: ${area.side} — ${area.label} (${mm.width} × ${mm.height} mm)${choice.design ? ` · design carregado no site: ${choice.design.path}` : ""}`;
        }),
      );
    }
    if (notes.trim()) lines.push("", `Notas: ${notes.trim()}`);
    if (!designsReady) lines.push("", "Envio a imagem do design numa mensagem à parte, logo a seguir a esta.");
    window.open(whatsappHref(lines.join("\n")), "_blank");
  };

  // Rendering -----------------------------------------------------------------
  const chip = (active: boolean) =>
    `rounded-lg border px-3.5 py-2 text-sm transition ${
      active ? "border-white bg-white text-black font-semibold" : "border-border-primary bg-[#0b0b0b] hover:border-white/40"
    }`;
  const sectionTitle = "text-sm font-semibold uppercase tracking-wider text-[#A1A1A1]";
  const photoAlt = sub ? `${nameLabel(category?.name ?? "")} ${nameLabel(sub.name)}` : "";
  const viewLabel = photos.hasViews
    ? `${t("customize.view")} ${t(`customize.views.${photos.selectedView}`)}`
    : photos.approxBack
      ? `${t("customize.view")} ${t("customize.approxBack")}`
      : undefined;
  const garmentPreview = (
    <Preview
      src={photos.src}
      alt={photoAlt}
      loading={photos.loading}
      profile={profile}
      size={previewSize}
      // Not on the colour step: the box would look like a choice already made.
      areas={chosenAreas
        .filter(({ area }) => step >= 2 && area.side === photos.photoSide)
        .map(({ area, choice }) => ({ area, designSrc: choice.design?.preview }))}
      approxBack={photos.approxBack}
      canChangeView={!!photos.src && (photos.hasViews || profile.areas.some((a) => a.side === "Trás"))}
      viewLabel={viewLabel}
      onStep={photos.stepView}
    />
  );

  const startCents = category && sub ? modelStartCents(category, sub) : null;
  const priceSummary = priced ? (
    <span className="flex flex-col leading-tight">
      <span className="text-[11px] uppercase tracking-wide text-[#A1A1A1]">{t("customize.total")}</span>
      <span className="text-lg font-bold">{price(priced.unitCents * quantity)}</span>
    </span>
  ) : spec && !priced ? (
    <span className="text-xs text-[#A1A1A1] max-w-[11rem]">{t("customize.priceOnRequest")}</span>
  ) : (
    <span className="text-sm text-[#A1A1A1]">
      {startCents !== null ? t("customize.from", { price: price(startCents) }) : stepNames[step]}
    </span>
  );
  const missingBox = "-m-3 rounded-lg p-3 ring-2 ring-amber-400";
  const missingText = (text: string) => (
    <p role="alert" className="mt-2 text-sm text-amber-300">
      {text}
    </p>
  );
  const densityLabel = (d: { value: string; label: string }) => t(`customize.densities.${d.value}`, { defaultValue: d.label });
  const designLaterToggle = !designsReady && (
    <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-border-primary bg-[#0b0b0b] p-3 text-sm">
      <input
        type="checkbox"
        checked={designLater}
        onChange={(e) => setDesignLater(e.target.checked)}
        className="mt-0.5 h-5 w-5 shrink-0 accent-cyan-400"
      />
      <span className="flex flex-col gap-0.5">
        {t("customize.designLater")}
        <span className="text-xs text-[#A1A1A1]">{t("customize.designLaterNote")}</span>
      </span>
    </label>
  );

  return (
    <div className="container mx-auto max-w-6xl px-4 pb-6 pt-8">
      <header className="mb-6 text-center" ref={topRef}>
        <h1 className="glow-title mx-auto text-3xl font-bold">{t("customize.title")}</h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm text-[#A1A1A1]">{t("customize.intro")}</p>
      </header>

      {/* Stepper */}
      <ol className="mx-auto mb-8 grid max-w-3xl grid-cols-4 gap-2" aria-label={t("customize.progress")}>
        {stepNames.map((name, i) => {
          const done = i < step;
          const active = i === step;
          return (
            <li key={name}>
              <button
                type="button"
                onClick={() => goTo(i)}
                disabled={!canGoTo(i)}
                aria-current={active ? "step" : undefined}
                className="group flex w-full flex-col items-center gap-1.5 disabled:cursor-not-allowed"
              >
                <span
                  className={`h-1.5 w-full rounded-full transition-colors ${
                    active ? "bg-cyan-400" : done ? "bg-cyan-400/50" : "bg-white/10"
                  }`}
                />
                <span
                  className={`items-center gap-1 whitespace-nowrap text-xs ${active ? "flex" : "hidden sm:flex"} ${
                    active ? "font-semibold text-white" : done ? "text-cyan-200" : "text-[#7F7F7F]"
                  }`}
                >
                  {done ? <Check className="h-3 w-3" aria-hidden /> : <span className="hidden sm:inline">{i + 1}.</span>}
                  {name}
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Step 1: the piece */}
      {step === 0 && (
        <section className="flex flex-col gap-8">
          <div>
            <h2 className={`${sectionTitle} mb-3`}>{t("customize.choosePiece")}</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {GARMENT_CATEGORIES.map((c) => {
                const start = categoryStartCents(c);
                const active = flow === "garment" && category?.name === c.name;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={() => chooseCategory(c)}
                    aria-pressed={active}
                    className={`group overflow-hidden rounded-xl border text-left transition ${
                      active ? "border-cyan-300 ring-1 ring-cyan-300" : "border-border-primary hover:border-white/40"
                    } bg-background-secondary`}
                  >
                    <div className="relative aspect-square bg-black">
                      <Image
                        src={c.subcategories[0].image}
                        alt=""
                        fill
                        sizes="(max-width: 640px) 50vw, 16vw"
                        className="object-contain transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="flex flex-col gap-0.5 p-2.5">
                      <span className="text-sm font-semibold">{nameLabel(c.name)}</span>
                      <span className="text-xs text-[#A1A1A1]">
                        {start !== null
                          ? t("customize.from", { price: price(start) })
                          : t("customize.modelsCount", { count: c.subcategories.length })}
                      </span>
                    </div>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={choosePatches}
                className="group overflow-hidden rounded-xl border border-border-primary bg-background-secondary text-left transition hover:border-white/40"
              >
                <div className="relative aspect-square bg-black">
                  <Image src={PATCH_PHOTO} alt="" fill sizes="(max-width: 640px) 50vw, 16vw" className="object-cover transition-transform duration-300 group-hover:scale-105" />
                </div>
                <div className="flex flex-col gap-0.5 p-2.5">
                  <span className="text-sm font-semibold">{nameLabel("Patches")}</span>
                  <span className="text-xs text-[#A1A1A1]">{t("customize.patchesCard")}</span>
                </div>
              </button>
            </div>
          </div>

          {category && flow === "garment" && (
            <div ref={modelsRef} className="scroll-mt-24">
              <h2 className={`${sectionTitle} mb-3`}>{t("customize.chooseModel", { category: nameLabel(category.name) })}</h2>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
                {category.subcategories.map((s) => {
                  const start = modelStartCents(category, s);
                  return (
                    <button
                      key={s.path}
                      type="button"
                      onClick={() => chooseModel(category, s)}
                      className={`group overflow-hidden rounded-xl border bg-background-secondary text-left transition ${
                        sub?.path === s.path ? "border-cyan-300 ring-1 ring-cyan-300" : "border-border-primary hover:border-white/40"
                      }`}
                    >
                      <div className="relative aspect-square bg-black">
                        <Image src={s.image} alt="" fill sizes="(max-width: 640px) 50vw, 16vw" className="object-contain transition-transform duration-300 group-hover:scale-105" />
                      </div>
                      <div className="flex flex-col gap-0.5 p-2.5">
                        <span className="text-sm font-semibold">{nameLabel(s.name)}</span>
                        {start !== null ? <span className="text-xs text-[#A1A1A1]">{t("customize.from", { price: price(start) })}</span> : null}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className="text-center text-sm text-[#A1A1A1]">
            {t("customize.special.prompt")}{" "}
            <a
              href={whatsappHref("Olá, gostaria de fazer um pedido especial:")}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-cyan-300 underline-offset-2 hover:underline"
            >
              {t("customize.special.link")}
            </a>
          </p>
        </section>
      )}

      {/* Garment steps 2-4 share the photo on the left */}
      {flow === "garment" && step > 0 && sub && (
        <section className="grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-10">
          <div className="md:sticky md:top-24 md:self-start">
            {garmentPreview}
            <p className="mt-3 text-center text-sm font-semibold">
              {nameLabel(category?.name ?? "")} · {nameLabel(sub.name)}
            </p>
          </div>

          <div className="flex flex-col gap-7">
            {step === 1 && (
              <>
                {densities.length > 1 && (
                  <div>
                    <h2 className={`${sectionTitle} mb-2.5`}>{t("customize.density")}</h2>
                    <div className="flex flex-wrap gap-2">
                      {densities.map((d) => (
                        <button key={d.value} type="button" className={chip(density === d.value)} onClick={() => setDensity(d.value)}>
                          {densityLabel(d)}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                {densities.length === 1 && <p className="text-sm text-[#A1A1A1]">{t("customize.density")}: {densityLabel(densities[0])}</p>}

                <div ref={missing === "color" ? missingRef : undefined}>
                  <h2 className={`${sectionTitle} mb-2.5`}>
                    {t("customize.color")}
                    {photos.colorLabel ? <span className="ml-2 normal-case tracking-normal font-normal text-white">{garmentColorName(photos.colorLabel, lang)}</span> : null}
                  </h2>
                  {photos.unavailableColor && photos.colorLabel ? (
                    <p className="mb-2.5 text-sm text-amber-300">
                      {t("customize.colorUnavailable", {
                        color: garmentColorName(photos.unavailableColor, lang),
                        other: garmentColorName(photos.colorLabel, lang),
                      })}
                    </p>
                  ) : null}
                  {colorOptions.length === 0 && !photos.loading ? (
                    <p className="text-sm text-[#7F7F7F]">{t("customize.noColors")}</p>
                  ) : (
                    <div role="radiogroup" aria-label={t("customize.color")} className="grid grid-cols-[repeat(auto-fill,minmax(2.5rem,1fr))] gap-2.5">
                      {colorOptions.map((o) => {
                        const active = o.value === photos.colorValue;
                        return (
                          <button
                            key={o.value}
                            type="button"
                            role="radio"
                            aria-checked={active}
                            aria-label={garmentColorName(o.label, lang)}
                            title={garmentColorName(o.label, lang)}
                            onClick={() => photos.setColor(o.value)}
                            className={`h-10 w-10 rounded-full border border-white/25 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 ${
                              active ? "scale-105 ring-2 ring-cyan-300 ring-offset-2 ring-offset-black" : "hover:scale-110"
                            }`}
                            style={{ background: o.hex ?? "repeating-linear-gradient(45deg, #2a2a2a 0 4px, #3a3a3a 4px 8px)" }}
                          />
                        );
                      })}
                    </div>
                  )}
                </div>

                <div ref={missing === "size" ? missingRef : undefined} className={missing === "size" ? missingBox : ""}>
                  <div className="mb-2.5 flex items-center justify-between gap-3">
                    <h2 className={sectionTitle}>{t("customize.size")}</h2>
                    {sizes.length > 1 && category ? (
                      <SizeGuideButton blank={blankIdFor(category.name, sub.name, density ?? undefined)} />
                    ) : null}
                  </div>
                  {sizes.length === 1 ? (
                    <p className="text-sm">{sizeLabel(sizes[0])}</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {sizes.map((s) => (
                        <button key={s} type="button" className={chip(size === s)} onClick={() => setSize(s)}>
                          {sizeLabel(s)}
                        </button>
                      ))}
                    </div>
                  )}
                  {missing === "size" ? missingText(t("customize.need.size")) : null}
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <p className="text-sm text-[#A1A1A1]">{t("customize.embroideryIntro")}</p>
                {(["Frente", "Trás"] as PrintSide[]).map((side) => {
                  const onSide = profile.areas.filter((a) => a.side === side);
                  if (!onSide.length) return null;
                  const choice = areas[side];
                  return (
                    <div key={side} className="flex flex-col gap-2.5">
                      <h2 className={sectionTitle}>{sideLabel(side)}</h2>
                      <div role="radiogroup" aria-label={sideLabel(side)} className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        {onSide.map((area) => {
                          const mm = printAreaMm(profile, area, effectiveSize ?? "Médio (M)");
                          const active = choice?.areaId === area.id;
                          return (
                            <button
                              key={area.id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => chooseArea(area)}
                              className={`flex items-center justify-between gap-2 rounded-lg border p-3 text-left transition sm:flex-col sm:items-start ${
                                active ? "border-emerald-400 bg-emerald-500/10" : "border-border-primary bg-[#0b0b0b] hover:border-white/40"
                              }`}
                            >
                              <span className="text-sm font-semibold">{areaName(area)}</span>
                              <span className="text-right text-xs text-[#A1A1A1] sm:text-left">
                                {mm.width} × {mm.height} mm
                                <span className="block">≈ {t(`customize.sizeHints.${sizeHintKey(mm.width, mm.height)}`)}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                      {choice && (
                        <div
                          ref={missing === "design" && !choice.design ? missingRef : undefined}
                          className="flex flex-col gap-2.5 rounded-lg border border-white/10 bg-[#0d0d0d] p-3"
                        >
                          <div className="flex items-center justify-between gap-3 text-xs">
                            <span className="text-[#A1A1A1]">{t("customize.designFor", { position: positionName(choice) })}</span>
                            {chosenAreas.length > 1 && (
                              <button type="button" onClick={() => removeArea(side)} className="shrink-0 py-1 text-cyan-300 underline-offset-2 hover:underline">
                                {t("customize.removeArea")}
                              </button>
                            )}
                          </div>
                          <DesignDrop
                            value={choice.design}
                            onChange={(design) => updateArea(side, { design })}
                            compact
                            missing={missing === "design" ? t("customize.need.design", { position: positionName(choice) }) : undefined}
                          />
                          <ThreadPicker value={choice.thread} onChange={(thread) => updateArea(side, { thread })} />
                        </div>
                      )}
                    </div>
                  );
                })}
                {designLaterToggle}
              </>
            )}

            {step === 3 && (
              <SummaryList
                rows={[
                  [t("customize.color"), photos.colorLabel ? garmentColorName(photos.colorLabel, lang) : ""],
                  [t("customize.size"), effectiveSize ? sizeLabel(effectiveSize) : ""],
                  ...(density && densities.length ? [[t("customize.density"), densityLabel(densities.find((d) => d.value === density) ?? densities[0])] as [string, string]] : []),
                  ...chosenAreas.map(
                    ({ area, choice }) =>
                      [
                        `${t("customize.embroidery")} ${sideLabel(area.side).toLowerCase()}`,
                        `${areaName(area)}${choice.design ? " ✓" : ""}`,
                      ] as [string, string],
                  ),
                ]}
                onEdit={(target) => goTo(target)}
                editTargets={[1, 1, ...(density && densities.length ? [1] : []), ...chosenAreas.map(() => 2)]}
                editLabel={t("customize.edit")}
              />
            )}

            {step === 3 && (
              <OrderPanel
                t={t}
                priced={priced}
                price={price}
                lineLabel={(key) =>
                  key === "base"
                    ? t("customize.basePrice", { model: nameLabel(sub.name) })
                    : areaName(profile.areas.find((a) => a.id === key) ?? ({ id: key, label: key } as PrintArea))
                }
                quantity={quantity}
                maxQty={maxQty}
                setQuantity={setQuantity}
                notes={notes}
                setNotes={setNotes}
                designsReady={designsReady}
                onAdd={addItem}
                onWhatsApp={whatsappOrder}
                onUpload={() => goTo(2)}
              />
            )}
          </div>
        </section>
      )}

      {/* Patch steps 2-4 */}
      {flow === "patch" && step > 0 && (
        <section className="mx-auto flex max-w-2xl flex-col gap-7">
          {step === 1 && (
            <div
              ref={missing === "patchSize" ? missingRef : undefined}
              className={`flex flex-col gap-4 ${missing === "patchSize" ? missingBox : ""}`}
            >
              <h2 className={sectionTitle}>{t("customize.patches.sizeTitle")}</h2>
              <div className="flex flex-wrap gap-2">
                {PATCH_PRESETS_MM.map((mm) => (
                  <button
                    key={mm}
                    type="button"
                    className={chip(patch.width === String(mm) && patch.height === String(mm))}
                    onClick={() => setPatch((p) => ({ ...p, width: String(mm), height: String(mm) }))}
                  >
                    {mm / 10} × {mm / 10} cm
                  </button>
                ))}
              </div>
              <p className="text-sm text-[#A1A1A1]">{t("customize.patches.custom")}</p>
              <div className="grid grid-cols-2 gap-4">
                {(["width", "height"] as const).map((dim) => (
                  <label key={dim} className="flex flex-col gap-1.5 text-sm">
                    {t(`customize.patches.${dim}`)}
                    <input
                      type="number"
                      inputMode="numeric"
                      min={10}
                      max={300}
                      value={patch[dim]}
                      onChange={(e) => setPatch((p) => ({ ...p, [dim]: e.target.value }))}
                      className="w-full rounded-md border border-border-primary bg-[#0a0a0a] p-3 text-base sm:text-sm focus:border-cyan-300 focus:outline-none"
                      placeholder="60"
                    />
                  </label>
                ))}
              </div>
              {missing === "patchSize" ? (
                missingText(t("customize.need.patch1"))
              ) : (
                <p className="text-xs text-[#7F7F7F]">{t("customize.patches.limits")}</p>
              )}
            </div>
          )}
          {step === 2 && (
            <div ref={missing === "design" ? missingRef : undefined} className="flex flex-col gap-3">
              <h2 className={sectionTitle}>{t("customize.patches.designTitle")}</h2>
              <DesignDrop
                value={patch.design}
                onChange={(design) => setPatch((p) => ({ ...p, design }))}
                missing={missing === "design" ? t("customize.need.patchDesign") : undefined}
              />
              {designLaterToggle}
            </div>
          )}
          {step === 3 && (
            <>
              <SummaryList
                rows={[
                  [t("customize.size"), spec?.kind === "patch" ? customDescription(spec) : ""],
                  [t("customize.patches.designTitle"), patch.design ? `${patch.design.name} ✓` : "—"],
                ]}
                onEdit={(target) => goTo(target)}
                editTargets={[1, 2]}
                editLabel={t("customize.edit")}
              />
              <OrderPanel
                t={t}
                priced={priced}
                price={price}
                lineLabel={() => t("customize.patches.unitPrice")}
                quantity={quantity}
                maxQty={maxQty}
                setQuantity={setQuantity}
                notes={notes}
                setNotes={setNotes}
                designsReady={designsReady}
                onAdd={addItem}
                onWhatsApp={whatsappOrder}
                onUpload={() => goTo(2)}
              />
            </>
          )}
        </section>
      )}

      {/* Bottom bar: back, price, continue. Sticky so it never hides the footer. */}
      {step > 0 && step < 3 && (
        <div className="sticky bottom-[calc(1rem+env(safe-area-inset-bottom))] z-10 mx-auto mt-8 flex max-w-3xl items-center gap-3 rounded-xl border border-border-primary bg-black/90 p-2.5 shadow-[0_-8px_30px_rgba(0,0,0,0.6)] backdrop-blur">
          <button
            type="button"
            onClick={() => goTo(step - 1)}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-border-primary hover:border-white/40"
            aria-label={t("customize.back")}
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div className="min-w-0 flex-1">{priceSummary}</div>
          <button
            type="button"
            onClick={goNext}
            className="flex h-11 items-center gap-2 rounded-lg bg-white px-5 text-sm font-semibold text-black transition hover:bg-neutral-200"
          >
            {t("customize.next")}
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
      {step > 0 && <WhatsAppHelp message="Olá, preciso de ajuda para personalizar uma peça no site." className="mt-6" />}
    </div>
  );
}

// Recap of the choices, each with a link back to its step.
function SummaryList({
  rows,
  editTargets,
  onEdit,
  editLabel,
}: {
  rows: [string, string][];
  editTargets: number[];
  onEdit: (step: number) => void;
  editLabel: string;
}) {
  return (
    <dl className="divide-y divide-white/10 rounded-xl border border-border-primary bg-background-secondary">
      {rows.map(([label, value], i) => (
        <div key={`${label}-${i}`} className="flex items-center justify-between gap-3 px-4 py-3">
          <dt className="text-sm text-[#A1A1A1]">{label}</dt>
          <dd className="flex items-center gap-3 text-right text-sm font-medium">
            {value}
            <button type="button" onClick={() => onEdit(editTargets[i])} className="text-xs font-normal text-cyan-300 hover:underline">
              {editLabel}
            </button>
          </dd>
        </div>
      ))}
    </dl>
  );
}

// Price breakdown, quantity, notes and the order buttons.
function OrderPanel({
  t,
  priced,
  price,
  lineLabel,
  quantity,
  maxQty,
  setQuantity,
  notes,
  setNotes,
  designsReady,
  onAdd,
  onWhatsApp,
  onUpload,
}: {
  t: ReturnType<typeof useTranslation>["t"];
  priced: ReturnType<typeof priceCustom>;
  price: (cents: number) => string;
  lineLabel: (key: string) => string;
  quantity: number;
  maxQty: number;
  setQuantity: (n: number) => void;
  notes: string;
  setNotes: (s: string) => void;
  designsReady: boolean;
  onAdd: (goToCart: boolean) => void;
  onWhatsApp: () => void;
  onUpload: () => void;
}) {
  const qtyButton = "flex h-10 w-10 items-center justify-center rounded-lg border border-border-primary hover:border-white/40 disabled:opacity-40";
  const whatsappButton = (
    <button
      type="button"
      onClick={onWhatsApp}
      className="flex h-12 items-center justify-center gap-2 rounded-lg bg-[#128C7E] font-semibold text-white transition hover:bg-[#0f6f63]"
    >
      <MessageCircle className="h-5 w-5" /> {t("customize.sendWhatsApp")}
    </button>
  );
  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between gap-3">
        <span className="text-sm text-[#A1A1A1]">{t("customize.quantity")}</span>
        <div className="flex items-center gap-2">
          <button type="button" className={qtyButton} onClick={() => setQuantity(Math.max(1, quantity - 1))} disabled={quantity <= 1} aria-label={t("cartPage.decrease")}>
            <Minus className="h-4 w-4" />
          </button>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={maxQty}
            value={quantity}
            onChange={(e) => setQuantity(Math.max(1, Math.min(maxQty, Math.floor(Number(e.target.value) || 1))))}
            className="h-10 w-16 rounded-lg border border-border-primary bg-[#0a0a0a] text-center text-base sm:text-sm"
            aria-label={t("customize.quantity")}
          />
          <button type="button" className={qtyButton} onClick={() => setQuantity(Math.min(maxQty, quantity + 1))} disabled={quantity >= maxQty} aria-label={t("cartPage.increase")}>
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <label className="flex flex-col gap-1.5 text-sm text-[#A1A1A1]">
        {t("customize.notesLabel")}
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value.slice(0, 500))}
          className="min-h-[90px] rounded-md border border-border-primary bg-[#0a0a0a] p-3 text-base text-white sm:text-sm focus:border-cyan-300 focus:outline-none"
          placeholder={t("customize.notesPlaceholder")}
        />
      </label>

      {priced ? (
        <div className="flex flex-col gap-4 rounded-xl border border-border-primary bg-background-secondary p-4">
          <ul className="flex flex-col gap-1.5 text-sm">
            {priced.lines.map((l) => (
              <li key={l.key} className="flex justify-between gap-3">
                <span className="text-[#A1A1A1]">{lineLabel(l.key)}</span>
                <span>{price(l.cents)}</span>
              </li>
            ))}
            {quantity > 1 && (
              <li className="flex justify-between gap-3 text-[#A1A1A1]">
                <span>× {quantity}</span>
                <span />
              </li>
            )}
          </ul>
          <div className="flex items-baseline justify-between border-t border-white/10 pt-3">
            <span className="text-sm">{t("customize.total")}</span>
            <span className="text-2xl font-bold">{price(priced.unitCents * quantity)}</span>
          </div>
          {designsReady ? (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => onAdd(true)}
                  className="flex h-12 items-center justify-center gap-2 rounded-lg bg-white font-semibold text-black transition hover:bg-neutral-200"
                >
                  {t("customize.buyNow")}
                </button>
                <button
                  type="button"
                  onClick={() => onAdd(false)}
                  className="flex h-12 items-center justify-center gap-2 rounded-lg border border-white/40 font-semibold transition hover:bg-white/10"
                >
                  <ShoppingBag className="h-4 w-4" /> {t("customize.addToCart")}
                </button>
              </div>
              <p className="text-center text-xs text-[#7F7F7F]">{t("customize.paymentNote")}</p>
            </>
          ) : (
            <>
              <p className="text-sm text-[#A1A1A1]">{t("customize.designByWhatsApp")}</p>
              {whatsappButton}
              <button type="button" onClick={onUpload} className="text-sm text-cyan-300 underline-offset-2 hover:underline">
                {t("customize.uploadInstead")}
              </button>
            </>
          )}
          {CUSTOM_DAYS ? <p className="text-center text-xs text-[#A1A1A1]">{t("customize.leadTime", { days: CUSTOM_DAYS })}</p> : null}
          <p className="text-center text-xs text-[#7F7F7F]">{t("customize.complexNote")}</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3 rounded-xl border border-border-primary bg-background-secondary p-4">
          <p className="text-sm text-[#A1A1A1]">{t("customize.quoteNote")}</p>
          {whatsappButton}
        </div>
      )}
    </div>
  );
}
