"use client";

import React, { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";

export const THEME_STORAGE_KEY = "printage-theme";
export const THEME_CHANGE_EVENT = "printage:theme-change";

interface ThemeToggleProps {
  className?: string;
  iconClassName?: string;
}

/**
 * Toggles the `dark` class on <html> and remembers the choice in localStorage.
 * The initial class is applied by the inline script in app/layout.tsx so the
 * page never flashes the wrong theme on first paint.
 */
export function ThemeToggle({ className, iconClassName }: ThemeToggleProps) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const syncFromDom = () => {
      setIsDark(document.documentElement.classList.contains("dark"));
    };
    syncFromDom();

    // Keep every toggle on the page (and other tabs) in sync.
    window.addEventListener(THEME_CHANGE_EVENT, syncFromDom);
    window.addEventListener("storage", syncFromDom);

    // Follow OS changes only while the user has not picked a theme explicitly.
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemChange = (event: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem(THEME_STORAGE_KEY)) return;
      } catch {
        // Storage unavailable; still follow the system preference.
      }
      document.documentElement.classList.toggle("dark", event.matches);
      document.documentElement.style.colorScheme = event.matches ? "dark" : "light";
      syncFromDom();
    };
    media.addEventListener("change", handleSystemChange);

    return () => {
      window.removeEventListener(THEME_CHANGE_EVENT, syncFromDom);
      window.removeEventListener("storage", syncFromDom);
      media.removeEventListener("change", handleSystemChange);
    };
  }, []);

  const toggleTheme = () => {
    const nextIsDark = !document.documentElement.classList.contains("dark");

    document.documentElement.classList.toggle("dark", nextIsDark);
    document.documentElement.style.colorScheme = nextIsDark ? "dark" : "light";

    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextIsDark ? "dark" : "light");
    } catch {
      // Storage can be unavailable (private mode, embedded webviews, etc.)
    }

    setIsDark(nextIsDark);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      aria-pressed={isDark}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors duration-200",
        className
      )}
    >
      <Moon className={cn("h-4 w-4 dark:hidden", iconClassName)} />
      <Sun className={cn("hidden h-4 w-4 dark:block", iconClassName)} />
    </button>
  );
}
