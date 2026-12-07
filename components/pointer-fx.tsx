"use client";

import { useEffect } from "react";

/**
 * One global pointer listener that feeds every interactive surface on the site:
 *
 * - `.spotlight` cards receive `--px` / `--py` so their glow follows the cursor.
 * - `[data-tilt]` panels receive `--rx` / `--ry` for a light 3D tilt.
 *
 * It is skipped on touch devices and when the visitor asked for reduced motion,
 * so nothing moves that the browser has been told not to move. Updates are
 * throttled to roughly one per frame and only touch the surface under the
 * cursor, so a busy page costs almost nothing.
 */
export function PointerFx() {
  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!fine.matches || reduce.matches) return;

    let active: HTMLElement | null = null;
    let last = 0;

    const reset = () => {
      if (!active) return;
      active.style.setProperty("--rx", "0deg");
      active.style.setProperty("--ry", "0deg");
      active.removeAttribute("data-pointer");
      active = null;
    };

    const onMove = (event: PointerEvent) => {
      const now = event.timeStamp || performance.now();
      if (now - last < 12) return;
      last = now;

      const target = (event.target as Element | null)?.closest?.(
        ".spotlight, [data-tilt]",
      ) as HTMLElement | null;

      if (target !== active) {
        reset();
        active = target;
        active?.setAttribute("data-pointer", "");
      }

      if (!target) return;
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      target.style.setProperty("--px", `${x.toFixed(2)}%`);
      target.style.setProperty("--py", `${y.toFixed(2)}%`);

      if (target.hasAttribute("data-tilt")) {
        target.style.setProperty("--rx", `${(((50 - y) / 50) * 1.6).toFixed(2)}deg`);
        target.style.setProperty("--ry", `${(((x - 50) / 50) * 1.8).toFixed(2)}deg`);
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, []);

  return null;
}
