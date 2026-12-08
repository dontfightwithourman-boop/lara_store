"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/types";

type CursorState = "product" | "cta" | "link" | "drag" | "disabled";

const STATES: CursorState[] = ["product", "cta", "link", "drag", "disabled"];

// Mirrors --cursor-halo-size in globals.css; used to place the label 14px from
// the ring without reading layout on every frame.
const HALO_SIZE: Record<CursorState | "none", number> = {
  product: 36,
  cta: 22,
  link: 18,
  drag: 28,
  disabled: 28,
  none: 28,
};

const EASE = 0.18; // 80–120ms settle at 60fps
const LABEL_GAP = 14;
const EDGE = 10;

/**
 * Precision RGB Halo: a 5px core pinned to the pointer and a 28px ring that
 * eases 14px behind what the pointer says, so aim stays exact while the light
 * has weight. Everything is written from one rAF loop as CSS custom properties;
 * React state is only used for the route mode.
 *
 * Mark any element with the state you want:
 *   data-cursor="product" | "cta" | "link" | "drag" | "disabled"
 *   data-cursor-label="مشاهده محصول"
 */
export function CursorHalo({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? "";
  const rootRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  // Route policy: full effect on home / listing / product detail, 40% quieter
  // everywhere else, and nothing at all on checkout, payment, login and admin.
  useEffect(() => {
    const rest = pathname.split("/").filter(Boolean).slice(1).join("/");
    const off = /^(checkout|payment|login|register|admin)(\/|$)/.test(rest);
    const full = rest === "" || /^(collections(\/|$)|product\/)/.test(rest);
    const html = document.documentElement;
    html.dataset.cursorMode = off ? "off" : full ? "full" : "quiet";
    return () => {
      delete html.dataset.cursorMode;
    };
  }, [pathname]);

  useEffect(() => {
    const root = rootRef.current;
    const label = labelRef.current;
    if (!root || !label) return;

    const html = document.documentElement;
    const hover = window.matchMedia("(hover: hover) and (pointer: fine)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const wide = window.matchMedia("(min-width: 1024px)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const allowed = () => hover.matches && !coarse.matches && wide.matches && !calm.matches;

    let frame = 0;
    let listening = false;
    let live = false;
    let outside = true;
    let state: CursorState | null = null;
    let text = "";
    let labelW = 0;
    let labelH = 0;

    let tx = 0;
    let ty = 0;
    let hx = 0;
    let hy = 0;
    let magnetX = 0;
    let magnetY = 0;

    let pressTimer = 0;
    let linkEl: HTMLElement | null = null;
    let linkRect: DOMRect | null = null;
    let tiltEl: HTMLElement | null = null;
    let tiltRect: DOMRect | null = null;
    let rectAt = 0;

    const setState = (next: CursorState | null, nextText: string) => {
      if (next !== state) {
        state = next;
        if (next) html.dataset.cursorState = next;
        else delete html.dataset.cursorState;
        linkEl = null;
        linkRect = null;
        magnetX = 0;
        magnetY = 0;
      }
      if (nextText !== text) {
        text = nextText;
        label.textContent = nextText;
        label.classList.toggle("is-visible", Boolean(nextText));
        if (nextText) {
          // One layout read per state change, never per frame.
          labelW = label.offsetWidth;
          labelH = label.offsetHeight;
        }
      }
      queue();
    };

    const placeLabel = () => {
      if (!text) return;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const size = HALO_SIZE[state ?? "none"];
      // Physical side chosen from the space available, so RTL near the right
      // edge flips the capsule to the pointer's left.
      let x = hx + size / 2 + LABEL_GAP;
      if (x + labelW > vw - EDGE) x = hx - size / 2 - LABEL_GAP - labelW;
      x = Math.max(EDGE, Math.min(x, vw - labelW - EDGE));
      const y = Math.max(EDGE, Math.min(hy - labelH / 2, vh - labelH - EDGE));
      label.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
    };

    const tick = () => {
      frame = 0;
      hx += (tx + magnetX - hx) * EASE;
      hy += (ty + magnetY - hy) * EASE;
      root.style.setProperty("--chx", `${hx.toFixed(1)}px`);
      root.style.setProperty("--chy", `${hy.toFixed(1)}px`);
      placeLabel();

      const settled =
        Math.abs(tx + magnetX - hx) < 0.12 && Math.abs(ty + magnetY - hy) < 0.12;
      if (!settled) frame = window.requestAnimationFrame(tick);
    };

    function queue() {
      if (!frame) frame = window.requestAnimationFrame(tick);
    }

    const resolve = (target: Element | null) => {
      if (!target) return { next: null as CursorState | null, nextText: "" };

      // Sold-out cards and disabled controls read as unavailable, not broken:
      // one muted grey ring, no red flash.
      const guard = target.closest?.(
        "button:disabled, [aria-disabled='true'], [data-cursor='disabled']",
      ) as HTMLElement | null;
      if (guard) {
        return { next: "disabled" as CursorState, nextText: "" };
      }

      const field = target.closest?.("input, textarea, select, [contenteditable='true']");
      if (field) return { next: null as CursorState | null, nextText: "" };

      const explicit = target.closest?.("[data-cursor]") as HTMLElement | null;
      const inForm = Boolean(target.closest?.("form"));

      if (explicit) {
        const raw = explicit.getAttribute("data-cursor");
        const next = STATES.includes(raw as CursorState) ? (raw as CursorState) : null;
        // Forms keep their own affordances: no capsule over the fields.
        const nextText = inForm ? "" : (explicit.getAttribute("data-cursor-label") ?? "");
        return { next, nextText };
      }

      const interactive = target.closest?.("a, button, [role='button'], summary") as
        | HTMLElement
        | null;
      if (interactive) {
        return { next: "link" as CursorState, nextText: "" };
      }

      return { next: null as CursorState | null, nextText: "" };
    };

    const track = (event: PointerEvent) => {
      if (html.dataset.cursorMode === "off") return;
      // Belt and braces: if a media change was missed, never paint on a narrow
      // screen, a coarse pointer or a reduced-motion session.
      if (!allowed()) return;

      tx = event.clientX;
      ty = event.clientY;

      if (outside) {
        // Re-entry must not fly in from the last exit point.
        hx = tx;
        hy = ty;
        outside = false;
      }

      root.style.setProperty("--ccx", `${Math.round(tx)}px`);
      root.style.setProperty("--ccy", `${Math.round(ty)}px`);

      if (!live) {
        live = true;
        html.dataset.cursorLive = "live";
      }

      const source = event.target as Element | null;
      const { next, nextText } = resolve(source);
      setState(next, nextText);

      // Magnetic pull: at most 3px toward the middle of a text link.
      if (next === "link") {
        const el = source?.closest?.("a, button, [role='button'], summary") as
          | HTMLElement
          | null;
        if (el !== linkEl) {
          linkEl = el;
          linkRect = el?.getBoundingClientRect() ?? null;
        }
        if (el && linkRect && linkRect.width > 0) {
          const cx = linkRect.left + linkRect.width / 2;
          const cy = linkRect.top + linkRect.height / 2;
          const dx = cx - tx;
          const dy = cy - ty;
          const dist = Math.hypot(dx, dy) || 1;
          const pull = Math.min(3, dist * 0.06);
          magnetX = (dx / dist) * pull;
          magnetY = (dy / dist) * pull;
        }
      } else {
        magnetX = 0;
        magnetY = 0;
      }

      // Card spotlight + tilt still ride the same pointer data.
      const tilt = source?.closest?.("[data-tilt], .spotlight") as HTMLElement | null;
      if (tilt !== tiltEl) {
        if (tiltEl) {
          tiltEl.style.setProperty("--rx", "0deg");
          tiltEl.style.setProperty("--ry", "0deg");
          tiltEl.removeAttribute("data-pointer");
        }
        tiltEl = tilt;
        tiltRect = null;
        tilt?.setAttribute("data-pointer", "");
      }
      if (tilt) {
        const now = performance.now();
        if (!tiltRect || now - rectAt > 300) {
          tiltRect = tilt.getBoundingClientRect();
          rectAt = now;
        }
        if (tiltRect.width > 0) {
          const x = ((tx - tiltRect.left) / tiltRect.width) * 100;
          const y = ((ty - tiltRect.top) / tiltRect.height) * 100;
          tilt.style.setProperty("--px", `${x.toFixed(1)}%`);
          tilt.style.setProperty("--py", `${y.toFixed(1)}%`);
          if (tilt.hasAttribute("data-tilt")) {
            tilt.style.setProperty("--rx", `${(((50 - y) / 50) * 5.2).toFixed(2)}deg`);
            tilt.style.setProperty("--ry", `${(((x - 50) / 50) * 5.8).toFixed(2)}deg`);
          }
        }
      }

      queue();
    };

    const onMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      track(event);
    };

    const onDown = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      track(event);
      html.dataset.cursorPress = "";
      window.clearTimeout(pressTimer);
      pressTimer = window.setTimeout(() => {
        delete html.dataset.cursorPress;
      }, 90);
    };

    const onUp = () => {
      window.clearTimeout(pressTimer);
      pressTimer = window.setTimeout(() => {
        delete html.dataset.cursorPress;
      }, 90);
    };

    const onLeave = () => {
      outside = true;
      live = false;
      delete html.dataset.cursorLive;
      delete html.dataset.cursorState;
      delete html.dataset.cursorPress;
      state = null;
      text = "";
      label.classList.remove("is-visible");
      magnetX = 0;
      magnetY = 0;
      if (tiltEl) {
        tiltEl.style.setProperty("--rx", "0deg");
        tiltEl.style.setProperty("--ry", "0deg");
        tiltEl.removeAttribute("data-pointer");
        tiltEl = null;
        tiltRect = null;
      }
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
    };

    const onVisibility = () => {
      if (document.hidden) {
        if (frame) {
          window.cancelAnimationFrame(frame);
          frame = 0;
        }
      } else if (live) {
        queue();
      }
    };

    const start = () => {
      if (listening || !allowed()) return;
      listening = true;
      window.addEventListener("pointermove", onMove, { passive: true });
      window.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      document.addEventListener("pointerleave", onLeave);
      window.addEventListener("blur", onLeave);
      document.addEventListener("visibilitychange", onVisibility);
    };

    const stop = () => {
      if (!listening) return;
      listening = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("blur", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
      onLeave();
    };

    const onMediaChange = () => (allowed() ? start() : stop());

    start();
    hover.addEventListener("change", onMediaChange);
    coarse.addEventListener("change", onMediaChange);
    wide.addEventListener("change", onMediaChange);
    calm.addEventListener("change", onMediaChange);

    return () => {
      hover.removeEventListener("change", onMediaChange);
      coarse.removeEventListener("change", onMediaChange);
      wide.removeEventListener("change", onMediaChange);
      calm.removeEventListener("change", onMediaChange);
      window.clearTimeout(pressTimer);
      stop();
    };
  }, []);

  return (
    <div ref={rootRef} className="cursor-halo" aria-hidden="true">
      <span className="cursor-halo__glow" />
      <span className="cursor-halo__halo" />
      <span className="cursor-halo__core" />
      <span ref={labelRef} className="cursor-halo__label" dir={locale === "fa" ? "rtl" : "ltr"} />
    </div>
  );
}
