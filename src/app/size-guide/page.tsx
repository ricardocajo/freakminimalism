'use client';
import { useTranslation } from 'react-i18next';
import { useState } from 'react';

type Category = 'man' | 'woman' | 'kid';

interface SizeGuideTranslations {
  title: string;
  description: string;
  howToMeasure: {
    title: string;
    steps: string[];
  };
}

// Supplier size charts in public/images/measurements/<category>-<garment>.png
const charts: Record<Category, string[]> = {
  man: ['tshirt', 'longsleeve', 'polo', 'baseball', 'cavas', 'sweat', 'hood', 'zipp'],
  woman: ['tshirt', 'longsleeve', 'polo', 'sweat', 'hood', 'zipp'],
  kid: ['tshirt', 'baseball', 'sweat', 'hood', 'zipp'],
};

export default function SizeGuidePage() {
  const { t } = useTranslation();
  const translations = t('sizeGuidePage', { returnObjects: true }) as SizeGuideTranslations;
  const [openCategory, setOpenCategory] = useState<null | Category>(null);

  return (
    <div className="flex flex-col gap-12">
      <h1 className="text-2xl font-bold glow-title">{translations.title}</h1>
      <div className="max-w-3xl">
        <p className="text-lg mb-6">
          {translations.description}
        </p>
        <div className="mb-8 p-4 border border-solid border-border-primary rounded-lg bg-background-secondary">
          <h2 className="font-semibold mb-2">{translations.howToMeasure.title}</h2>
          <ul className="list-disc pl-5 space-y-1 text-sm text-[#A1A1A1]">
            {translations.howToMeasure.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
        <div className="grid gap-4">
          {/* Accordion items for each category */}
          {(['man', 'woman', 'kid'] as Category[]).map((cat) => {
            const isOpen = openCategory === cat;
            const label = t(`sizeGuidePage.categories.${cat}`);
            return (
              <div key={cat} className="border border-solid border-border-primary rounded-lg overflow-hidden">
                <button
                  className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors ${isOpen ? 'bg-[#111] text-white' : 'bg-background-secondary hover:bg-[#1a1a1a]'}`}
                  onClick={() => setOpenCategory(isOpen ? null : cat)}
                  aria-expanded={isOpen}
                  aria-controls={`panel-${cat}`}
                >
                  <span className="font-medium">{label}</span>
                  <span className="ml-3 text-sm opacity-80">{isOpen ? '−' : '+'}</span>
                </button>
                {isOpen && (
                  <div id={`panel-${cat}`} className="p-4 border-t border-solid border-border-primary">
                    <div className="grid gap-6">
                      {charts[cat].map((garment) => {
                        const name = t(`sizeGuidePage.garments.${garment}`);
                        return (
                          <figure key={garment} className="flex flex-col gap-2">
                            <figcaption className="text-sm font-medium">{name}</figcaption>
                            {/* The charts are wide and their labels small: on phones they
                              * keep a readable width and scroll sideways instead of shrinking. */}
                            <div className="overflow-x-auto rounded bg-white">
                              {/* Plain <img> on purpose: Vercel free tier's image optimisation quota is limited. */}
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={`/images/measurements/${cat}-${garment}.png`}
                                alt={t('sizeGuidePage.chartAlt', { garment: name, category: label })}
                                loading="lazy"
                                className="w-full min-w-[600px] h-auto object-contain"
                              />
                            </div>
                          </figure>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
