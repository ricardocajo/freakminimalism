"use client";
import { useTranslation } from "react-i18next";
import { Truck, Clock, Palette, Scissors, MapPin, Info } from "lucide-react";
import { CUSTOM_DAYS, MADE_TO_ORDER_DAYS } from "@/data/options";
import { FREE_SHIPPING_THRESHOLD_EUR, SHIPPING_EUR, formatPrice } from "@/lib/shop";

type Option = { title: string; duration: string; price?: string; free?: string };

interface DeliveryTranslations {
  title: string;
  description: string;
  shippingOptions: {
    title: string;
    processing: Option;
    madeToOrder: Option;
    personalize: Option;
    mainland: Option;
    islands: Option;
  };
  onlyPortugal: string;
  tracking: { title: string; description: string };
}

export default function DeliveryPage() {
  const { t, i18n } = useTranslation();
  const price = formatPrice(SHIPPING_EUR, i18n.language);
  // Whole euros read better here: "100 €", not "100,00 €".
  const threshold = formatPrice(FREE_SHIPPING_THRESHOLD_EUR, i18n.language).replace(/[.,]00/, "");
  const translations = t("deliveryPage", { returnObjects: true,
    price,
    threshold,
    madeToOrderDays: MADE_TO_ORDER_DAYS,
    customDays: CUSTOM_DAYS,
  }) as DeliveryTranslations;
  const o = translations.shippingOptions;

  const options = [
    { icon: Clock, ...o.processing },
    { icon: Scissors, ...o.madeToOrder },
    { icon: Palette, ...o.personalize },
    { icon: Truck, ...o.mainland },
    { icon: MapPin, ...o.islands },
  ];

  return (
    <div className="flex flex-col gap-12 max-w-5xl mx-auto px-4 py-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold glow-title">{translations.title}</h1>
        <p className="text-lg text-[#A1A1A1] max-w-2xl">{translations.description}</p>
      </header>

      <section>
        <h2 className="text-xl font-semibold mb-5">{translations.shippingOptions.title}</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {options.map(({ icon: Icon, title, duration, price, free }) => (
            <div
              key={title}
              className="flex gap-4 p-5 rounded-lg border border-solid border-border-primary bg-background-secondary transition-colors hover:border-[#3a3a3a]"
            >
              <div className="flex shrink-0 items-center justify-center w-10 h-10 rounded-full bg-[#0C0C0C] border border-border-primary">
                <Icon className="w-5 h-5 text-white" strokeWidth={1.5} />
              </div>
              <div className="flex flex-col gap-1">
                <h3 className="font-semibold">{title}</h3>
                <p className="text-sm text-[#A1A1A1]">{duration}</p>
                {price ? <p className="text-sm">{price}</p> : null}
                {free ? <p className="text-sm text-[#A1A1A1]">{free}</p> : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      <p className="flex items-center gap-2 text-sm text-[#A1A1A1]">
        <Info className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden />
        {translations.onlyPortugal}
      </p>

      <section className="p-6 border border-solid border-border-primary rounded-lg bg-background-secondary">
        <h2 className="text-xl font-semibold mb-3">{translations.tracking.title}</h2>
        <p className="text-[#A1A1A1]">{translations.tracking.description}</p>
      </section>
    </div>
  );
}
