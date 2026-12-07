"use client";

import { useEffect } from "react";

/**
 * One global pointer listener that feeds every interactive surface on the site:
 *
 * - `.spotlight` cards receive `--px` / `--py` so their glow follows the cursor.
 * - `[data-tilt]` panels receive `--rx` / `--ry` for a 3D tilt.
 * - the document keeps `--mx` / `--my` for the page-wide halo that trails the
 *   pointer, so something visible always moves with it even between cards.
 *
 * Touch devices get the same behaviour from taps and drags: the surface under
 * the finger lights up, the halo jumps to the touch point and fades after a
 * moment. Only a request for reduced motion turns the whole layer off.
 */
export function PointerFx() {
  useEffect(() => {
    const root = document.documentElement;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let active: HTMLElement | null = null;
    let last = 0;
    let releaseTimer = 0;
    let idleTimer = 0;

    const reset = () => {
      if (!active) return;
      active.style.setProperty("--rx", "0deg");
      active.style.setProperty("--ry", "0deg");
      active.removeAttribute("data-pointer");
      active = null;
    };

    const track = (event: PointerEvent) => {
      root.style.setProperty("--mx", `${event.clientX.toFixed(1)}px`);
      root.style.setProperty("--my", `${event.clientY.toFixed(1)}px`);
      root.setAttribute("data-pointer-live", "");
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => root.removeAttribute("data-pointer-live"), 1600);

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
        target.style.setProperty("--rx", `${(((50 - y) / 50) * 5.2).toFixed(2)}deg`);
        target.style.setProperty("--ry", `${(((x - 50) / 50) * 5.8).toFixed(2)}deg`);
      }
    };

    const onMove = (event: PointerEvent) => {
      const now = event.timeStamp || performance.now();
      if (now - last < 12) return;
      last = now;
      window.clearTimeout(releaseTimer);
      track(event);
    };

    // A tap has no hover to end, so keep the surface lit briefly, then let go.
    const onDown = (event: PointerEvent) => {
      window.clearTimeout(releaseTimer);
      last = 0;
      track(event);
    };

    const onUp = () => {
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(reset, 900);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);

    return () => {
      window.clearTimeout(releaseTimer);
      window.clearTimeout(idleTimer);
      root.removeAttribute("data-pointer-live");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
    };
  }, []);

  return <div className="pointer-halo" aria-hidden="true" />;
}
