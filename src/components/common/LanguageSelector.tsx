"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import Image from 'next/image';
interface Language {
  code: string;
  /** Each language's name in itself, as language pickers conventionally show it. */
  label: string;
}

const languages: Language[] = [
  { code: "pt", label: "Português" },
  { code: "en", label: "English" },
];

export function LanguageSelector() {
  const { i18n } = useTranslation();
  const currentLocale = i18n.language?.startsWith("en") ? "en" : "pt";
  const current = languages.find((l) => l.code === currentLocale) ?? languages[0];
  const [open, setOpen] = useState(false);

  const changeLanguage = async (lng: string) => {
    await i18n.changeLanguage(lng);
    setOpen(false);
  };

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger
        aria-label={currentLocale === "pt" ? `Idioma: ${current.label}` : `Language: ${current.label}`}
        className="flex items-center px-3 py-1.5 rounded-md transition-colors hover:bg-white/10"
      >
        <div className="w-6 h-6">
          <Image
            src={`/images/flags/${currentLocale === 'pt' ? 'pt' : 'uk'}.svg`}
            alt=""
            width={24}
            height={24}
            className="object-contain"
            sizes="24px"
          />
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-8" align="end">
        {languages.map((language) => (
          <DropdownMenuItem
            key={language.code}
            onClick={() => changeLanguage(language.code)}
            aria-label={language.label}
            lang={language.code}
            className="p-0.5"
          >
            <div className="w-6 h-6 mx-auto">
              <Image
                src={`/images/flags/${language.code === 'pt' ? 'pt' : 'uk'}.svg`}
                alt=""
                width={24}
                height={24}
                className="object-contain"
                sizes="24px"
              />
            </div>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
