"use client";

import { useEffect } from "react";

/**
 * Drives the page-wide pointer language and the local spotlight/tilt effects.
 * The ring trails the pointer with a short eased follow, the dot stays exact,
 * and both are written from one rAF loop.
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
    let over = false;
    let last = 0;
    let releaseTimer = 0;
    let idleTimer = 0;
    let frame = 0;
    let targetX = -160;
    let targetY = -160;
    let currentX = targetX;
    let currentY = targetY;

    const moveRing = () => {
      frame = 0;
      // The lamp drifts; the ring and invert dot must sit exactly on the pointer.
      const style = root.dataset.cursor;
      const ease = style === "ring" || style === "blend" ? 1 : 0.16;
      currentX += (targetX - currentX) * ease;
      currentY += (targetY - currentY) * ease;
      root.style.setProperty("--mx", `${currentX.toFixed(1)}px`);
      root.style.setProperty("--my", `${currentY.toFixed(1)}px`);

      if (Math.abs(targetX - currentX) > 0.1 || Math.abs(targetY - currentY) > 0.1) {
        frame = window.requestAnimationFrame(moveRing);
      }
    };

    const queueRing = () => {
      if (!frame) frame = window.requestAnimationFrame(moveRing);
    };

    const reset = () => {
      root.removeAttribute("data-pointer-press");
      if (active) {
        active.style.setProperty("--rx", "0deg");
        active.style.setProperty("--ry", "0deg");
        active.removeAttribute("data-pointer");
        active = null;
        activeRect = null;
      }
    };

    const track = (event: PointerEvent) => {
      const now = performance.now();
      targetX = event.clientX;
      targetY = event.clientY;

      // The dot follows the event exactly; only the ring is interpolated.
      root.style.setProperty("--hx", `${Math.round(targetX)}px`);
      root.style.setProperty("--hy", `${Math.round(targetY)}px`);
      root.setAttribute("data-pointer-live", "");
      queueRing();

      window.clearTimeout(idleTimer);
      idleTimer = window.setTimeout(() => root.removeAttribute("data-pointer-live"), 1400);

      const source = event.target as Element | null;
      const isOver = Boolean(
        source?.closest?.("a, button, [role='button'], input, select, textarea, label"),
      );
      if (isOver !== over) {
        over = isOver;
        root.toggleAttribute("data-pointer-over", isOver);
      }

      const target = source?.closest?.(".spotlight, [data-tilt]") as HTMLElement | null;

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

    const onLeave = () => {
      root.removeAttribute("data-pointer-over");
      over = false;
      reset();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("blur", onLeave);

    return () => {
      window.clearTimeout(releaseTimer);
      window.clearTimeout(idleTimer);
      if (frame) window.cancelAnimationFrame(frame);
      root.removeAttribute("data-pointer-live");
      root.removeAttribute("data-pointer-over");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
    };
  }, []);

  return (
    <div className="pointer-halo" aria-hidden="true">
      <span className="pointer-halo__glow" />
      <span className="pointer-halo__dot" />
      <span className="pointer-halo__ring" />
      <span className="pointer-halo__invert" />
    </div>
  );
}
