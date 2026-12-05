"use client";

import { useEffect, useMemo, useState } from "react";
import {
  type PrintSide,
  type Subcategory,
  VIEW_ORDER,
  VIEW_TO_SIDE,
  type View,
  isModelWithDensity,
  isQueenPolarWithGama,
  parsePolarGWName,
  parseTeeName,
  prettyColorLabel,
  simpleColorLabel,
} from "./data";
import SWATCHES from "./swatches.json";

// Supplier photos of the chosen model: which folder they are in, the colours
// they come in, and which photo to show for a colour and view. Photos come in
// three layouts: one folder per fabric weight (T-shirts), front/side/back sets
// ("Luanda_Black_Front.jpg", "preto_f.jpg") and one photo per colour ("11.png").

type ImageMode = "density" | "gama" | "simple";
type NameMode = "brand_color_view" | "polar_gw";

export type ColorOption = { value: string; label: string; hex?: string };

const swatchHex = (key: string): string | undefined => (SWATCHES as Record<string, string>)[key];
const cycleView = (view: View, delta: number) =>
  VIEW_ORDER[(VIEW_ORDER.indexOf(view) + delta + VIEW_ORDER.length) % VIEW_ORDER.length];

export function useGarmentPhotos(sub: Subcategory | null, density: string | null) {
  const [, cat, model] = sub?.path.split("/").filter(Boolean) ?? [];
  const [productImages, setProductImages] = useState<string[]>([]);
  const [imageMode, setImageMode] = useState<ImageMode>("simple");
  const [folderPrefix, setFolderPrefix] = useState("");
  const [nameMode, setNameMode] = useState<NameMode>("brand_color_view");
  // Differs from the model for QUEEN/POLAR, whose photos live under "POLAR GAMA WOMEN".
  const [modelDir, setModelDir] = useState("");
  const [loading, setLoading] = useState(false);
  // Photo-per-colour products: the chosen file. Front/side/back sets: the colour name.
  const [pickedImage, setPickedImage] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedView, setSelectedView] = useState<View>("Front");
  // Photo-per-colour products have no back photo: the back is approximated.
  const [simpleSide, setSimpleSide] = useState<PrintSide>("Frente");

  useEffect(() => {
    if (!cat || !model) return;
    const controller = new AbortController();
    let cancelled = false;

    const list = async (params: Record<string, string>) => {
      const res = await fetch(`/api/personalizar/images?${new URLSearchParams(params)}`, { signal: controller.signal });
      if (!res.ok) return [] as string[];
      const data = await res.json().catch(() => ({}));
      return Array.isArray(data.images) ? (data.images as string[]) : [];
    };

    (async () => {
      setLoading(true);
      try {
        let imgs: string[] = [];
        let mode: ImageMode = "simple";
        let names: NameMode = "brand_color_view";
        let prefix = "";
        let dir = model;

        if (isModelWithDensity(cat, model) && density) {
          imgs = await list({ category: cat, model, density });
          if (imgs.length) {
            mode = "density";
            prefix = `${density}/`;
          }
        }
        if (!imgs.length && isQueenPolarWithGama(cat, model)) {
          imgs = await list({ category: cat, model: "POLAR GAMA WOMEN" });
          if (imgs.length) {
            mode = "gama";
            names = "polar_gw";
            dir = "POLAR GAMA WOMEN";
          }
        }
        if (!imgs.length) {
          imgs = await list({ category: cat, model });
          if (imgs.some((n) => parsePolarGWName(n) && !parseTeeName(n))) {
            mode = "gama";
            names = "polar_gw";
          } else if (imgs.some((n) => parseTeeName(n))) {
            mode = "gama";
          }
        }
        if (cancelled) return;

        setProductImages(imgs);
        setImageMode(mode);
        setFolderPrefix(prefix);
        setNameMode(names);
        setModelDir(dir);
        setSelectedView("Front");
        setSimpleSide("Frente");
        // Nothing pre-selected: the customer picks the colour. The first photo
        // is shown meanwhile so the step isn't empty.
        setSelectedColor(null);
        setPickedImage(null);
      } catch (err) {
        if (cancelled || (err as { name?: string })?.name === "AbortError") return;
        setProductImages([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [cat, model, density]);

  const hasViews = imageMode !== "simple";
  const parse = nameMode === "polar_gw" ? parsePolarGWName : parseTeeName;
  const imageDir = cat ? `${cat}/${modelDir || model}/${folderPrefix}` : "";

  const colorOptions: ColorOption[] = useMemo(() => {
    if (!hasViews) {
      return productImages.map((file) => ({ value: file, label: simpleColorLabel(file), hex: swatchHex(imageDir + file) }));
    }
    const colors = Array.from(new Set(productImages.map((n) => parse(n)?.color).filter((c): c is string => !!c)));
    return colors.map((color) => {
      const forColor = productImages.filter((n) => parse(n)?.color === color);
      const front = forColor.find((n) => parse(n)?.view === "Front");
      const hex = [front, ...forColor].map((n) => (n ? swatchHex(imageDir + n) : undefined)).find(Boolean);
      return { value: color, label: prettyColorLabel(color), hex };
    });
  }, [hasViews, productImages, parse, imageDir]);

  // The chosen colour (or, before choosing, the first one) in the chosen view,
  // falling back to another view of that colour when a photo is missing.
  const shownColor = hasViews ? selectedColor ?? colorOptions[0]?.value ?? null : null;
  const selectedImage = useMemo(() => {
    if (!hasViews) return pickedImage ?? productImages[0] ?? null;
    if (!shownColor) return null;
    for (const v of [selectedView, "Front", "Side", "Back"] as View[]) {
      const match = productImages.find((n) => {
        const p = parse(n);
        return p && p.color === shownColor && p.view === v;
      });
      if (match) return match;
    }
    return null;
  }, [hasViews, pickedImage, productImages, shownColor, selectedView, parse]);

  const colorValue = hasViews ? selectedColor : pickedImage;
  const setColor = (value: string) => (hasViews ? setSelectedColor(value) : setPickedImage(value));
  const colorLabel = colorOptions.find((o) => o.value === colorValue)?.label ?? null;

  // Side of the garment in the photo (front/side shots show no areas from the back).
  const shownView = selectedImage && hasViews ? parse(selectedImage)?.view : undefined;
  const photoSide: PrintSide | null = !selectedImage
    ? null
    : hasViews
      ? (shownView && VIEW_TO_SIDE[shownView]) ?? null
      : simpleSide;

  const stepView = (delta: number) => {
    if (hasViews) setSelectedView((v) => cycleView(v, delta));
    else setSimpleSide((s) => (s === "Frente" ? "Trás" : "Frente"));
  };
  const showSide = (side: PrintSide) => {
    if (hasViews) setSelectedView(side === "Trás" ? "Back" : "Front");
    else setSimpleSide(side);
  };

  return {
    loading,
    src: selectedImage ? `/images/personalizar/${imageDir}${selectedImage}` : null,
    hasViews,
    colorOptions,
    colorValue,
    colorLabel,
    setColor,
    selectedView,
    photoSide,
    /** Photo-per-colour product showing its (approximate) back. */
    approxBack: !hasViews && !!selectedImage && simpleSide === "Trás",
    stepView,
    showSide,
  };
}
