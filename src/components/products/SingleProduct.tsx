"use client";

import { useRef, useState } from "react";
import { Product } from "@/types/types";
import { ProductImages } from "./ProductImages";
import { AddToCart, type MissingChoice } from "@/components/cart/AddToCart";
import { SizeGuideButton } from "@/components/common/SizeGuideButton";
import { WhatsAppHelp } from "@/components/common/WhatsAppHelp";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";
import { useTranslation } from "react-i18next";
import { resolveLang } from "@/libs/utils";
import { formatPrice } from "@/lib/shop";
import { useSoldOut, useUnits } from "@/lib/useSoldOut";
import { stockKey } from "@/lib/stockKey";
import { useLaunch } from "@/lib/useLaunch";
import { colorName, isCounted, isReadyMade, isUnique, photoFor, productOptions, MADE_TO_ORDER_DAYS, type ColorChoice } from "@/data/options";

interface SingleProductProps {
  product: Product;
}

// With a single option there is nothing to choose, so it starts selected; the
// size is otherwise always the customer's choice (no silent default).
const only = <T,>(list: T[]) => (list.length === 1 ? list[0] : null);

const missingStyle = "-m-3 rounded-lg p-3 ring-2 ring-amber-400";

export const SingleProduct = ({ product }: SingleProductProps) => {
  const { t, i18n } = useTranslation();
  const language = resolveLang(i18n.language);
  const options = productOptions(product);
  const unique = isUnique(product);
  const counted = isCounted(product);
  const soldOut = useSoldOut().has(product._id);
  const units = useUnits(product._id);
  const [selectedColor, setSelectedColor] = useState<string | null>(
    // The colour in the first photo, since that is the one on screen.
    only(options.colors)?.id ?? Object.keys(product.photoColors ?? {})[0] ?? null,
  );
  const { release, upcoming, earlyAccess } = useLaunch(product);
  const releaseLabel = release !== null
    ? new Date(release).toLocaleString(language === "en" ? "en-GB" : language === "es" ? "es-ES" : "pt-PT", {
        day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: "Europe/Lisbon",
      })
    : "";
  const [selectedSize, setSelectedSize] = useState<string | null>(only(options.sizes));
  const [selectedThread, setSelectedThread] = useState<string | null>(null);
  const [threadOpen, setThreadOpen] = useState(false);
  const [missing, setMissing] = useState<MissingChoice | null>(null);
  const sizeRef = useRef<HTMLDivElement>(null);
  const colorRef = useRef<HTMLDivElement>(null);

  const askFor = (choice: MissingChoice) => {
    setMissing(choice);
    (choice === "size" ? sizeRef : colorRef).current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };
  const chooseSize = (size: string) => {
    setSelectedSize(size);
    setMissing((m) => (m === "size" ? null : m));
  };
  const chooseColor = (color: string) => {
    setSelectedColor(color);
    setMissing((m) => (m === "color" ? null : m));
  };

  // Counted pieces: units left per colour/size (null until /api/stock answers).
  const unitsOf = (color: string | null, size: string) =>
    !counted || !units
      ? null
      : color
        ? (units[stockKey(color, size)] ?? 0)
        : options.colors.reduce((n, c) => n + (units[stockKey(c.id, size)] ?? 0), 0);
  const left = selectedSize ? unitsOf(selectedColor, selectedSize) : null;
  const sold = soldOut || (counted && left === 0 && !!selectedColor);

  const swatches = (list: ColorChoice[], selected: string | null, onSelect: (id: string) => void, small = false) =>
    list.map((color) => {
      const isSelected = selected === color.id;
      const label = colorName(color, color.id, language, t);
      return (
        <button
          key={color.id}
          type="button"
          onClick={() => onSelect(color.id)}
          aria-label={label}
          aria-pressed={isSelected}
          title={label}
          className={`${small ? "w-7 h-7" : "w-9 h-9"} rounded-full transition-all duration-150 ease outline-none ring-offset-2 ring-offset-background-secondary ${
            isSelected ? "ring-2 ring-white scale-105" : "ring-1 ring-border-primary hover:ring-border-secondary"
          }`}
          style={{ background: color.css }}
        />
      );
    });

  const nameOf = (list: ColorChoice[], id: string) => colorName(list.find((c) => c.id === id), id, language, t);

  const { composition, care } = product.translations[language];

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-wrap justify-between gap-8">
        <div className="grow-999 basis-0">
          <ProductImages product={product} first={photoFor(product, selectedColor)} />
        </div>
        <div className="sticky flex flex-col items-center justify-center w-full h-full gap-5 grow basis-600 top-8">
          <div className="w-full border border-solid rounded border-border-primary bg-background-secondary">
            <div className="flex flex-col justify-between gap-3 p-5 border-b border-solid border-border-primary">
              {unique ? (
                <span className="self-start px-2 py-0.5 text-xs font-semibold tracking-wide uppercase border rounded-full border-white/40">
                  {sold ? t("productDetails.sold") : t("productDetails.uniquePiece")}
                </span>
              ) : counted ? (
                <span className="self-start px-2 py-0.5 text-xs font-semibold tracking-wide uppercase border rounded-full border-white/40">
                  {soldOut ? t("productDetails.soldOut") : t("productDetails.inStock")}
                </span>
              ) : null}
              <h1 className="text-3xl font-bold">
                {product.translations[language].name}
              </h1>
              {product.translations[language].description ? (
                <p className="text-[#A1A1A1] text-sm">
                  {product.translations[language].description}
                </p>
              ) : null}
              <div className="flex items-center gap-3 mt-1">
                {product.discountPrice ? (
                  <>
                    <span className="text-base line-through text-[#7F7F7F]">
                      {formatPrice(product.price, i18n.language)}
                    </span>
                    <span className="text-lg font-semibold">
                      {formatPrice(product.discountPrice, i18n.language)}
                    </span>
                    <span className="ml-auto flex items-center justify-center px-2 py-1 text-xs font-semibold text-white bg-[#E53E3E] rounded-full">
                      -{Math.round(((product.price - product.discountPrice) / product.price) * 100)}%
                    </span>
                  </>
                ) : (
                  <span className="text-lg font-semibold">{formatPrice(product.price, i18n.language)}</span>
                )}
              </div>
              {!isReadyMade(product) && MADE_TO_ORDER_DAYS ? (
                <p className="text-xs text-[#A1A1A1]">{t("productDetails.madeToOrder", { days: MADE_TO_ORDER_DAYS })}</p>
              ) : null}
            </div>
            <div className="flex flex-col gap-5 p-5">
              <div ref={sizeRef} className={`flex flex-col gap-2.5 ${missing === "size" ? missingStyle : ""}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-[#A1A1A1]">{t("productDetails.size")}</span>
                  {options.sizes.length > 1 ? <SizeGuideButton blank={product.blank} /> : null}
                </div>
                <div className="flex flex-wrap gap-2.5" role="group" aria-label={t("productDetails.size")}>
                  {options.sizes.map((size) => {
                    const none = unitsOf(selectedColor, size) === 0;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => chooseSize(size)}
                        aria-pressed={selectedSize === size}
                        title={none ? t("productDetails.soldOut") : undefined}
                        className={`flex items-center justify-center min-w-[3.5rem] min-h-11 border border-solid px-3 py-1.5 rounded transition duration-150 ease text-13 ${
                          selectedSize === size
                            ? "bg-white text-black border-white"
                            : "bg-black border-border-primary hover:border-border-secondary"
                        }${none ? " line-through opacity-50" : ""}`}
                      >
                        <span>{t(`sizes.${size}`, { defaultValue: size })}</span>
                      </button>
                    );
                  })}
                </div>
                {missing === "size" ? <p role="alert" className="text-sm text-amber-300">{t("products.no_size_message")}</p> : null}
              </div>
              <div ref={colorRef} className={`flex flex-col gap-2.5 ${missing === "color" ? missingStyle : ""}`}>
                <span className="text-sm text-[#A1A1A1]">
                  {t("productDetails.color")}
                  {selectedColor ? <span className="ml-2 text-white">{nameOf(options.colors, selectedColor)}</span> : null}
                </span>
                {options.colors.length > 1 ? (
                  <div className="flex flex-wrap gap-2.5" role="group" aria-label={t("productDetails.color")}>
                    {swatches(options.colors, selectedColor, chooseColor)}
                  </div>
                ) : null}
                {missing === "color" ? <p role="alert" className="text-sm text-amber-300">{t("products.no_color_message")}</p> : null}
              </div>
              {counted && left !== null && left > 0 && selectedColor ? (
                <p className="text-xs text-[#A1A1A1]">{t("productDetails.unitsLeft", { count: left })}</p>
              ) : null}
              {options.threadColors.length > 0 ? (
                <div className="flex flex-col gap-2.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="text-[#A1A1A1]">
                      {t("productDetails.threadColor")}
                      <span className="ml-2 text-white">
                        {selectedThread ? nameOf(options.threadColors, selectedThread) : t("productDetails.threadAsPhoto")}
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setThreadOpen((open) => !open)}
                      aria-expanded={threadOpen}
                      className="shrink-0 text-cyan-300 underline-offset-2 hover:underline"
                    >
                      {t(threadOpen ? "help.close" : "customize.edit")}
                    </button>
                  </div>
                  {threadOpen ? (
                    <div className="flex flex-wrap items-center gap-2" role="group" aria-label={t("productDetails.threadColor")}>
                      <button
                        type="button"
                        onClick={() => setSelectedThread(null)}
                        aria-pressed={!selectedThread}
                        className={`rounded-full border px-3 py-1 text-xs ${selectedThread ? "border-border-primary" : "border-white bg-white text-black"}`}
                      >
                        {t("productDetails.threadAsPhoto")}
                      </button>
                      {swatches(options.threadColors, selectedThread, setSelectedThread, true)}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>
            <div className="border-t border-solid border-border-primary">
              {sold ? (
                <p className="p-5 text-sm text-center text-[#A1A1A1]">
                  {counted ? (soldOut ? t("productDetails.soldOutNote") : t("productDetails.variantSoldOut")) : t("productDetails.soldNote")}
                </p>
              ) : upcoming ? (
                <p className="p-5 text-sm text-center text-[#A1A1A1]">
                  {t("productDetails.availableFrom", { date: releaseLabel })}
                  <span className="block mt-1 text-xs">{t("productDetails.earlyAccessHint")}</span>
                </p>
              ) : (
              <>
              {earlyAccess ? (
                <p className="px-5 pt-4 text-xs text-center text-emerald-300">{t("productDetails.earlyAccess", { date: releaseLabel })}</p>
              ) : null}
              <AddToCart
                product={product}
                selectedColor={selectedColor}
                selectedSize={selectedSize}
                selectedThread={selectedThread}
                onMissing={askFor}
              />
              </>
              )}
            </div>
          </div>
          <WhatsAppHelp message={`Olá, tenho uma dúvida sobre este artigo: ${product.translations.pt.name}`} />
          <div className="w-full" data-orientation="vertical">
            <Accordion type="single" defaultValue={composition ? "composition" : "care"} collapsible>
              {composition ? (
                <AccordionItem value="composition" className="border-b border-[#2E2E2E]">
                  <AccordionTrigger className="flex flex-1 items-center justify-between py-4 font-medium transition-all [&[data-state=open]>.lucide-chevron-down]:rotate-180 text-sm">
                    {t("productDetails.composition")}
                    <ChevronDown className="w-4 h-4 transition-transform duration-200 shrink-0" />
                  </AccordionTrigger>
                  <AccordionContent className="overflow-hidden text-[#A1A1A1] text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                    {composition}
                  </AccordionContent>
                </AccordionItem>
              ) : null}
              {care ? (
                <AccordionItem value="care" className="border-b border-[#2E2E2E]">
                  <AccordionTrigger className="flex flex-1 items-center justify-between py-4 font-medium transition-all [&[data-state=open]>.lucide-chevron-down]:rotate-180 text-sm">
                    {t("productDetails.care")}
                    <ChevronDown className="w-4 h-4 transition-transform duration-200 shrink-0" />
                  </AccordionTrigger>
                  <AccordionContent className="overflow-hidden text-[#A1A1A1] text-sm transition-all data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down">
                    {care}
                  </AccordionContent>
                </AccordionItem>
              ) : null}
            </Accordion>
          </div>
        </div>
      </div>
    </div>
  );
};
