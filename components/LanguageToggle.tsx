"use client";

import React from "react";
import { useLanguage } from "@/components/LanguageProvider";
import type { AppLocale } from "@/lib/i18n";

interface LanguageToggleProps {
  dark?: boolean;
  accent?: "blue" | "indigo";
  onChangeLocale?: (next: AppLocale) => void;
}

export default function LanguageToggle({
  dark = false,
  accent = "blue",
  onChangeLocale,
}: LanguageToggleProps) {
  const { locale, setLocale } = useLanguage();

  const handleSelect = (next: AppLocale) => {
    if (next === locale) return;
    setLocale(next);
    onChangeLocale?.(next);
  };

  const activeCls =
    accent === "indigo"
      ? "bg-[#7a82f5] text-white shadow-2xs"
      : "bg-[#1a91f0] text-white shadow-2xs";

  return (
    <div
      role="group"
      aria-label="Language switcher"
      data-testid="language-switcher"
      className={`inline-flex items-center p-0.5 rounded-[6px] border shrink-0 ${
        dark
          ? "bg-slate-900 border-slate-700 text-slate-300"
          : "bg-[#eff2f9] border-slate-200 text-[#1e2532]"
      }`}
    >
      {(["en", "fr"] as AppLocale[]).map((code) => {
        const active = locale === code;
        return (
          <button
            key={code}
            type="button"
            onClick={() => handleSelect(code)}
            aria-pressed={active}
            aria-label={code === "en" ? "Switch to English" : "Passer en français"}
            data-testid={`lang-btn-${code}`}
            className={`px-2 py-1 rounded-[4px] text-[11px] font-extrabold uppercase tracking-wide transition-colors cursor-pointer ${
              active
                ? activeCls
                : dark
                ? "text-slate-300 hover:text-white"
                : "text-slate-600 hover:text-[#1e2532]"
            }`}
          >
            {code.toUpperCase()}
          </button>
        );
      })}
    </div>
  );
}
