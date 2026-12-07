import { useSyncExternalStore } from "react";
import { THEME_KEY, themeColors, type Theme } from "@/lib/theme";

// The theme lives on <html data-theme>, so CSS can style both modes without React re-rendering.

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function currentTheme(): Theme {
  return document.documentElement.dataset.theme === "light" ? "light" : "dark";
}

export function useTheme(): Theme {
  return useSyncExternalStore(subscribe, currentTheme, (): Theme => "dark");
}

export function toggleTheme() {
  setTheme(currentTheme() === "dark" ? "light" : "dark");
}

export function setTheme(next: Theme) {
  if (next === currentTheme()) return;
  document.documentElement.dataset.theme = next;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeColors[next]);
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch {
    // Storage can be unavailable (private browsing); the theme still applies for this visit.
  }
  listeners.forEach((listener) => listener());
}
