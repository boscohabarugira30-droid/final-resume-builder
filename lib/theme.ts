"use client";

import { useEffect, useCallback, useSyncExternalStore } from "react";

const THEME_STORAGE_KEY = "bosco_theme";
const THEME_EVENT = "bosco-theme-change";

export function applyThemeClass(isDark: boolean) {
  if (typeof document === "undefined") return;
  document.documentElement.classList.toggle("dark", isDark);
}

export function readStoredTheme(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark") return true;
    if (saved === "light") return false;
  } catch {}
  return document.documentElement.classList.contains("dark");
}

function subscribeTheme(onStoreChange: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY) onStoreChange();
  };
  window.addEventListener(THEME_EVENT, onStoreChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(THEME_EVENT, onStoreChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useTheme() {
  const dark = useSyncExternalStore(subscribeTheme, readStoredTheme, () => false);

  useEffect(() => {
    applyThemeClass(dark);
  }, [dark]);

  const setDark = useCallback((nextValue: boolean | ((prev: boolean) => boolean)) => {
    const current = readStoredTheme();
    const resolved = typeof nextValue === "function" ? nextValue(current) : nextValue;
    applyThemeClass(resolved);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, resolved ? "dark" : "light");
    } catch {}
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent<boolean>(THEME_EVENT, { detail: resolved }));
    }
  }, []);

  const toggleDark = useCallback(() => {
    setDark((prev) => !prev);
  }, [setDark]);

  return { dark, setDark, toggleDark };
}
