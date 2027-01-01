"use client";

import React, { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from "react";
import {
  getLocaleSnapshot,
  getServerLocaleSnapshot,
  setLocalePreference,
  subscribeLocale,
  TRANSLATIONS,
  type AppLocale,
  type TranslationDictionary,
} from "@/lib/i18n";

interface LanguageContextValue {
  locale: AppLocale;
  setLocale: (next: AppLocale) => void;
  toggleLocale: () => void;
  t: TranslationDictionary;
}

const LanguageContext = createContext<LanguageContextValue>({
  locale: "en",
  setLocale: setLocalePreference,
  toggleLocale: () => setLocalePreference(getLocaleSnapshot() === "fr" ? "en" : "fr"),
  t: TRANSLATIONS.en,
});

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const locale = useSyncExternalStore(
    subscribeLocale,
    getLocaleSnapshot,
    getServerLocaleSnapshot
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale: setLocalePreference,
      toggleLocale: () => setLocalePreference(locale === "fr" ? "en" : "fr"),
      t: TRANSLATIONS[locale],
    }),
    [locale]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage(): LanguageContextValue {
  return useContext(LanguageContext);
}
