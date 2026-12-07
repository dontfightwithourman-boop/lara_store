"use client";

import { Moon, Sun } from "@/components/icons";
import { useShop } from "@/components/shop-provider";

const STORAGE_KEY = "lara-theme";

export function ThemeToggle({ className = "" }: { className?: string }) {
  const { chrome } = useShop();

  const toggle = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode: the theme still applies for this visit.
    }
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={chrome.theme.toLight}
      className={`relative flex h-10 w-10 items-center justify-center text-mist transition-colors hover:text-chalk ${className}`}
    >
      <Sun className="theme-sun h-[18px] w-[18px]" />
      <Moon className="theme-moon h-[18px] w-[18px]" />
    </button>
  );
}
