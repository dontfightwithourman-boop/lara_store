"use client";

import { useEffect } from "react";

/**
 * Drives the page-wide pointer language and the local spotlight/tilt effects.
 * The cursor itself uses a short rAF interpolation so it feels attached to the
 * pointer while still looking fluid at high pointer report rates.
 */
export function PointerFx() {
  useEffect(() => {
    const root = document.documentElement;
    // Touch devices and reduced-motion users get no pointer work at all: not
    // even the listeners, since the halo is hidden for them in CSS.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

    let active: HTMLElement | null = null;
    let activeRect: DOMRect | null = null;
    let rectAt = 0;
    let last = 0;
    let releaseTimer = 0;
    let idleTimer = 0;
    let frame = 0;
    let targetX = -160;
    let targetY = -160;
    let currentX = targetX;
    let currentY = targetY;

    const moveCursor = () => {
      frame = 0;
      currentX += (targetX - currentX) * 0.72;
      currentY += (targetY - currentY) * 0.72;
      root.style.setProperty("--mx", `${currentX.toFixed(1)}px`);
      root.style.setProperty("--my", `${currentY.toFixed(1)}px`);

      if (Math.abs(targetX - currentX) > 0.08 || Math.abs(targetY - currentY) > 0.08) {
        frame = window.requestAnimationFrame(moveCursor);
      }
    };

    const queueCursor = () => {
      if (!frame) frame = window.requestAnimationFrame(moveCursor);
    };

    const reset = () => {
      root.removeAttribute("data-pointer-press");
      if (!active) return;
      active.style.setProperty("--rx", "0deg");
      active.style.setProperty("--ry", "0deg");
      active.removeAttribute("data-pointer");
      active.removeAttribute("data-pointer-press");
      active = null;
      activeRect = null;
    };

    const track = (event: PointerEvent) => {
      const now = performance.now();
      targetX = event.clientX;
      targetY = event.clientY;
      root.setAttribute("data-pointer-live", "");
      queueCursor();
      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => root.removeAttribute("data-pointer-live"), 1400);

      const target = (event.target as Element | null)?.closest?.(
        ".spotlight, [data-tilt]",
      ) as HTMLElement | null;

      if (target !== active) {
        reset();
        active = target;
        active?.setAttribute("data-pointer", "");
      }

      if (!target) return;
      // Measuring on every move forces a layout read; the rect only needs a
      // refresh when the target changes or the page has moved.
      if (!activeRect || now - rectAt > 300) {
        activeRect = target.getBoundingClientRect();
        rectAt = now;
      }
      const rect = activeRect;
      if (rect.width === 0 || rect.height === 0) return;
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      target.style.setProperty("--px", `${x.toFixed(1)}%`);
      target.style.setProperty("--py", `${y.toFixed(1)}%`);

      if (target.hasAttribute("data-tilt")) {
        target.style.setProperty("--rx", `${(((50 - y) / 50) * 5.2).toFixed(2)}deg`);
        target.style.setProperty("--ry", `${(((x - 50) / 50) * 5.8).toFixed(2)}deg`);
      }
    };

    const onMove = (event: PointerEvent) => {
      const now = event.timeStamp || performance.now();
      if (now - last < 8) return;
      last = now;
      window.clearTimeout(releaseTimer);
      track(event);
    };

    const onDown = (event: PointerEvent) => {
      window.clearTimeout(releaseTimer);
      last = 0;
      track(event);
      root.setAttribute("data-pointer-press", "");
    };

    const onUp = () => {
      root.removeAttribute("data-pointer-press");
      window.clearTimeout(releaseTimer);
      releaseTimer = window.setTimeout(reset, 700);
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
      if (frame) window.cancelAnimationFrame(frame);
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
