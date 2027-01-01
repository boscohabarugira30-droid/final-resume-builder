"use client";

import { useEffect, useSyncExternalStore } from "react";

export const THEME_STORAGE_KEY = "bosco_theme_v1";
const LEGACY_THEME_KEY = "bosco_theme";
const THEME_EVENT = "bosco-theme-change";

export function subscribeTheme(callback: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const onStorage = (e: StorageEvent) => {
    if (e.key === THEME_STORAGE_KEY || e.key === LEGACY_THEME_KEY || e.key === null) {
      callback();
    }
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(THEME_EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(THEME_EVENT, callback);
  };
}

export function getThemeSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const primary = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (primary === "dark") return true;
    if (primary === "light") return false;
    const legacy = window.localStorage.getItem(LEGACY_THEME_KEY);
    if (legacy === "dark") return true;
    if (legacy === "light") return false;
    return document.documentElement.classList.contains("dark");
  } catch {
    return false;
  }
}

export function getServerThemeSnapshot(): boolean {
  return false;
}

export function setThemePreference(dark: boolean): void {
  if (typeof window === "undefined") return;
  const val = dark ? "dark" : "light";
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, val);
    window.localStorage.setItem(LEGACY_THEME_KEY, val);
  } catch {
    // Ignore storage quota / privacy mode errors
  }
  document.documentElement.classList.toggle("dark", dark);
  window.dispatchEvent(new Event(THEME_EVENT));
}

export function toggleThemePreference(): boolean {
  const next = !getThemeSnapshot();
  setThemePreference(next);
  return next;
}

/**
 * Shared client-safe dark mode hook synced across all routes via localStorage,
 * custom event, storage event, and root <html>.dark class.
 */
export function useThemeMode() {
  const dark = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  return {
    dark,
    setDark: setThemePreference,
    toggleDark: toggleThemePreference,
  };
}
