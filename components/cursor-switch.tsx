"use client";

import { useEffect, useState } from "react";
import type { Locale } from "@/lib/types";

export const CURSOR_STYLES = ["lamp", "ring", "blend", "off"] as const;
export type CursorStyle = (typeof CURSOR_STYLES)[number];

const STORAGE_KEY = "lara-cursor";

const labels: Record<Locale, Record<CursorStyle | "title", string>> = {
  fa: { title: "نشانگر", lamp: "نور", ring: "حلقه", blend: "معکوس", off: "خاموش" },
  en: { title: "Cursor", lamp: "Lamp", ring: "Ring", blend: "Invert", off: "Off" },
};

/**
 * Preview-only control: pick which pointer follower the site uses. The choice
 * lives on <html data-cursor> so the CSS swap is instant, and is remembered in
 * localStorage. Delete this component (and its one line in the layout) when the
 * winner is chosen.
 */
export function CursorSwitch({ locale }: { locale: Locale }) {
  const [style, setStyle] = useState<CursorStyle>("lamp");

  useEffect(() => {
    const stored = window.localStorage.getItem(STORAGE_KEY) as CursorStyle | null;
    const initial = stored && CURSOR_STYLES.includes(stored) ? stored : "lamp";
    setStyle(initial);
    document.documentElement.dataset.cursor = initial;
  }, []);

  function choose(next: CursorStyle) {
    setStyle(next);
    document.documentElement.dataset.cursor = next;
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode: the choice simply is not remembered.
    }
  }

  const copy = labels[locale];

  return (
    <div className="pointer-switch" role="group" aria-label={copy.title}>
      <span className="pointer-switch__title">{copy.title}</span>
      {CURSOR_STYLES.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => choose(option)}
          aria-pressed={style === option}
        >
          {copy[option]}
        </button>
      ))}
    </div>
  );
}
