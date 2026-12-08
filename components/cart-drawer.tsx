"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart, lineId, type CartLine } from "@/components/cart-provider";
import { Close, Minus, Plus, Truck } from "@/components/icons";
import { useShop } from "@/components/shop-provider";
import { formatPrice } from "@/lib/catalog";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function CartDrawer() {
  const { chrome, locale, path, products, settings } = useShop();
  const {
    lines,
    isOpen,
    closeCart,
    subtotal,
    shipping,
    total,
    setQty,
    removeLine,
    addLine,
    count,
  } = useCart();

  const panelRef = useRef<HTMLElement | null>(null);
  const [undoLine, setUndoLine] = useState<CartLine | null>(null);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const remaining = Math.max(settings.freeShippingThreshold - subtotal, 0);
  const progress = Math.min(
    settings.freeShippingThreshold > 0 ? (subtotal / settings.freeShippingThreshold) * 100 : 100,
    100,
  );

  // While the drawer is open: lock focus inside it, close on Escape and hand
  // focus back to whatever opened it.
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.activeElement as HTMLElement | null;
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(panel?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []).filter(
        (element) => element.offsetParent !== null,
      );

    focusables()[0]?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeCart();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      previous?.focus?.();
    };
  }, [isOpen, closeCart]);

  useEffect(
    () => () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
    },
    [],
  );

  // The cart is the one place the halo turns itself down: the pointer light must
  // never compete with line items and the total.
  useEffect(() => {
    const html = document.documentElement;
    html.toggleAttribute("data-cart-open", isOpen);
    return () => html.removeAttribute("data-cart-open");
  }, [isOpen]);

  function remove(line: CartLine) {
    removeLine(lineId(line));
    setUndoLine(line);
    if (undoTimer.current) clearTimeout(undoTimer.current);
    undoTimer.current = setTimeout(() => setUndoLine(null), 6000);
  }

  function undo() {
    if (!undoLine) return;
    const { qty, ...rest } = undoLine;
    addLine(rest, qty);
    setUndoLine(null);
    if (undoTimer.current) clearTimeout(undoTimer.current);
  }

  return (
    <div
      className={`fixed inset-0 z-[70] ${isOpen ? "" : "pointer-events-none"}`}
      aria-hidden={!isOpen}
      // `inert` removes the closed drawer from the tab order and the a11y tree,
      // so Tab never lands on controls the customer cannot see.
      inert={!isOpen}
    >
      <button
        type="button"
        tabIndex={isOpen ? 0 : -1}
        aria-label={chrome.actions.close}
        onClick={closeCart}
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen ? "opacity-100" : "opacity-0"
        }`}
      />
      <aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={chrome.cart.title}
        className={`absolute top-0 end-0 flex h-full w-full max-w-[440px] flex-col border-s border-line bg-ink-soft shadow-[var(--shadow-card-hover)] transition-transform duration-500 [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] sm:rounded-l-[24px] sm:rtl:rounded-r-[24px] ${
          isOpen ? "translate-x-0" : "ltr:translate-x-full rtl:-translate-x-full"
        }`}
      >
        <header className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div className="flex items-baseline gap-3">
            <h2 className="font-display text-[15px] tracking-wide">{chrome.cart.title}</h2>
            <span className="text-[11px] text-dim">
              {count} {chrome.cart.items}
            </span>
          </div>
          <button
            type="button"
            onClick={closeCart}
            className="flex h-10 w-10 items-center justify-center rounded-pill text-mist transition-colors hover:bg-surface hover:text-chalk"
            aria-label={chrome.actions.close}
          >
            <Close className="h-4 w-4" />
          </button>
        </header>

        <p aria-live="polite" className="sr-only">
          {count} {chrome.cart.items}
        </p>

        <div className="border-b border-line-soft px-5 py-3">
          <div className="flex items-center gap-2 text-[11px] text-mist">
            <Truck className="h-4 w-4 text-signal" />
            {remaining > 0 ? (
              <span>
                {formatPrice(remaining, locale)} {chrome.cart.freeShipLeft}
              </span>
            ) : (
              <span>{chrome.cart.freeShipUnlocked}</span>
            )}
          </div>
          <div className="mt-2 h-[3px] w-full overflow-hidden rounded-pill bg-line">
            <div
              className="h-full rounded-pill bg-gradient-to-r from-rgb-2 via-rgb-3 to-rgb-4 transition-[width] duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-start justify-center pb-16">
              <p className="font-display text-[20px] text-chalk">{chrome.cart.emptyTitle}</p>
              <p className="mt-2 max-w-[280px] text-[13px] leading-relaxed text-mist">
                {chrome.cart.emptyBody}
              </p>
              <Link href={path("/collections/all")} onClick={closeCart} className="btn btn-ghost mt-6">
                {chrome.cart.browse}
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-line-soft">
              {lines.map((line) => {
                const id = lineId(line);
                const product = products.find((item) => item.slug === line.slug);
                const name = product?.name ?? line.name;
                const image = product?.images[0] ?? line.image;
                return (
                  <li key={id} className="flex gap-4 py-4">
                    <Link
                      href={path(`/product/${line.slug}`)}
                      onClick={closeCart}
                      className="zoomable relative h-[88px] w-[72px] shrink-0 overflow-hidden rounded-input bg-surface"
                    >
                      <Image src={image} alt={name} fill sizes="72px" className="object-cover" />
                    </Link>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link
                            href={path(`/product/${line.slug}`)}
                            onClick={closeCart}
                            dir="auto"
                            className="block text-[13px] text-chalk hover:underline"
                          >
                            {name}
                          </Link>
                          {line.variant && (
                            <p className="mt-0.5 text-[11px] text-dim">{line.variant}</p>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(line)}
                          className="rounded-pill px-2 py-1 text-[10px] tracking-[0.12em] text-dim uppercase transition-colors hover:text-chalk"
                        >
                          {chrome.cart.remove}
                        </button>
                      </div>
                      <div className="mt-auto flex items-center justify-between pt-3">
                        <div className="flex items-center rounded-pill border border-line">
                          <button
                            type="button"
                            onClick={() => setQty(id, line.qty - 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-pill text-mist transition-colors hover:text-chalk"
                            aria-label={`${chrome.cart.remove} ${name}`}
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-6 text-center text-[11px] tabular-nums">{line.qty}</span>
                          <button
                            type="button"
                            onClick={() => setQty(id, line.qty + 1)}
                            className="flex h-9 w-9 items-center justify-center rounded-pill text-mist transition-colors hover:text-chalk"
                            aria-label={`+ ${name}`}
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                        <span className="text-[13px] tabular-nums">
                          {formatPrice(line.price * line.qty, locale)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {undoLine && (
          <div
            role="status"
            className="flex items-center justify-between gap-3 border-t border-line-soft bg-signal-soft px-5 py-2.5 text-[11.5px] text-chalk"
          >
            <span className="truncate">{chrome.cart.removed}</span>
            <button
              type="button"
              onClick={undo}
              className="shrink-0 font-medium text-signal underline decoration-signal/40 underline-offset-4 hover:decoration-signal"
            >
              {chrome.cart.undo}
            </button>
          </div>
        )}

        <footer className="border-t border-line bg-surface/40 px-5 py-5">
          <div className="space-y-2 text-[12px]">
            <div className="flex justify-between text-mist">
              <span>{chrome.cart.subtotal}</span>
              <span className="tabular-nums">{formatPrice(subtotal, locale)}</span>
            </div>
            <div className="flex justify-between text-mist">
              <span>{chrome.cart.shipping}</span>
              <span className="tabular-nums">
                {subtotal === 0
                  ? "—"
                  : shipping === 0
                    ? chrome.cart.free
                    : formatPrice(settings.shippingFee, locale)}
              </span>
            </div>
            <div className="flex justify-between border-t border-line-soft pt-2 text-[14px] text-chalk">
              <span>{chrome.cart.total}</span>
              <span className="tabular-nums">{formatPrice(total, locale)}</span>
            </div>
          </div>
          <Link
            href={path("/cart")}
            onClick={closeCart}
            className={`btn btn-primary mt-4 w-full ${lines.length === 0 ? "pointer-events-none opacity-40" : ""}`}
          >
            {chrome.cart.continue}
          </Link>
          <p className="mt-3 text-center text-[10px] text-dim">{chrome.cart.note}</p>
        </footer>
      </aside>
    </div>
  );
}
