"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart-provider";
import { useShop } from "@/components/shop-provider";
import { Card, Check, Minus, Plus, ReturnArrow, Shield, Truck } from "@/components/icons";
import { Rating } from "@/components/product-card";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function ProductPurchase({ product }: { product: Product }) {
  const { chrome, locale, path } = useShop();
  const { addLine } = useCart();
  const [variant, setVariant] = useState(product.variants?.[0]);
  const [qty, setQty] = useState(1);
  const soldOut = product.stock === 0;
  const maxQty = Math.max(1, Math.min(10, product.stock));

  const add = () => {
    if (soldOut) return;
    addLine(
      {
        slug: product.slug,
        name: product.name,
        price: product.price,
        image: product.images[0],
        variant,
        stock: product.stock,
      },
      qty,
    );
  };

  return (
    <>
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] tracking-[0.14em] text-dim uppercase">{product.kind}</p>
          <a href="#reviews" className="transition-opacity hover:opacity-80">
            <Rating value={product.rating} count={product.reviewCount} />
          </a>
        </div>

        <h1
          dir="auto"
          className="mt-3 font-display text-[clamp(2rem,4.4vw,2.9rem)] leading-[1.05] tracking-[-0.02em] text-start"
        >
          {product.name}
        </h1>
        <p className="mt-3 text-[15px] leading-relaxed text-mist">{product.tagline}</p>

        <div className="mt-6 flex flex-wrap items-baseline gap-3">
          <span className="font-display text-[23px] tabular-nums">
            {formatPrice(product.price, locale)}
          </span>
          {product.compareAt !== undefined && product.compareAt > product.price && (
            <>
              <span className="text-[13px] text-dim line-through tabular-nums">
                {formatPrice(product.compareAt, locale)}
              </span>
              <span className="border border-signal/40 bg-signal-soft px-2 py-0.5 text-[11px] text-signal">
                {chrome.card.save} {formatPrice(product.compareAt - product.price, locale)}
              </span>
            </>
          )}
        </div>
        <p className="mt-1.5 text-[11px] text-dim">{chrome.pdp.instalments}</p>

        <p className="mt-6 max-w-[520px] text-[13px] leading-[1.9] text-mist">{product.blurb}</p>

        <div className="mt-6">
          {product.stock === 0 ? (
            <span className="inline-flex items-center gap-2 text-[12px] text-mist">
              <span className="h-1.5 w-1.5 rounded-full bg-dim" />
              {chrome.pdp.stockOut}
            </span>
          ) : product.stock <= 10 ? (
            <span className="inline-flex items-center gap-2 text-[12px] text-signal">
              <span className="h-1.5 w-1.5 rounded-full bg-signal" />
              {toLocaleDigits(product.stock, locale)} {chrome.pdp.stockLow}
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 text-[12px] text-mist">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal" />
              {chrome.pdp.stockIn}
            </span>
          )}
        </div>

        {product.variants && product.variantLabel && (
          <div className="mt-7">
            <div className="flex items-center justify-between">
              <p className="eyebrow">{product.variantLabel}</p>
              <p className="text-[11px] text-mist">{variant}</p>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {product.variants.map((option) => (
                <button
                  key={option}
                  type="button"
                  onClick={() => setVariant(option)}
                  aria-pressed={variant === option}
                  className={`border px-3.5 py-2 text-[12px] transition-colors ${
                    variant === option
                      ? "border-chalk bg-chalk text-ink"
                      : "border-line text-mist hover:border-mist/40 hover:text-chalk"
                  }`}
                >
                  {option}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="mt-7 flex flex-col gap-3 sm:flex-row">
          <div className="flex h-12 items-center justify-between border border-line px-1 sm:w-[130px]">
            <button
              type="button"
              onClick={() => setQty((value) => Math.max(1, value - 1))}
              className="flex h-10 w-9 items-center justify-center text-mist transition-colors hover:text-chalk"
              aria-label="-"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="text-[13px] tabular-nums">{toLocaleDigits(qty, locale)}</span>
            <button
              type="button"
              onClick={() => setQty((value) => Math.min(maxQty, value + 1))}
              className="flex h-10 w-9 items-center justify-center text-mist transition-colors hover:text-chalk"
              aria-label="+"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          <button
            type="button"
            onClick={add}
            disabled={soldOut}
            data-cursor="cta"
            className="btn btn-primary h-12 flex-1 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {soldOut
              ? chrome.pdp.stockOut
              : `${chrome.pdp.addToBag} — ${formatPrice(product.price * qty, locale)}`}
          </button>
        </div>

        <div className="mt-6 grid gap-3 border-y border-line-soft py-5 sm:grid-cols-3">
          <div className="flex items-start gap-2.5">
            <Truck className="mt-0.5 h-4 w-4 shrink-0 text-mist" />
            <p className="text-[11px] leading-relaxed text-mist">{chrome.pdp.shipFlat}</p>
          </div>
          <div className="flex items-start gap-2.5">
            <ReturnArrow className="mt-0.5 h-4 w-4 shrink-0 text-mist" />
            <p className="text-[11px] leading-relaxed text-mist">{chrome.pdp.returnsShort}</p>
          </div>
          <div className="flex items-start gap-2.5">
            <Shield className="mt-0.5 h-4 w-4 shrink-0 text-mist" />
            <p className="text-[11px] leading-relaxed text-mist">{chrome.pdp.warrantyShort}</p>
          </div>
        </div>

        <ul className="mt-6 space-y-2.5">
          {product.highlights.map((highlight) => (
            <li key={highlight} className="flex items-start gap-2.5 text-[12.5px] text-mist">
              <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
              {highlight}
            </li>
          ))}
        </ul>

        <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-dim">
          <span className="inline-flex items-center gap-1.5">
            <Card className="h-3.5 w-3.5" />
            {chrome.trust.secure}
          </span>
        </div>

        <p className="mt-4 text-[11px] text-dim">
          {chrome.pdp.askBefore}{" "}
          <Link
            href={path("/contact")}
            className="text-mist underline decoration-line underline-offset-4 hover:text-chalk"
          >
            {chrome.pdp.askLink}
          </Link>
          {chrome.pdp.answerPerson}
        </p>
      </div>

      {/* Sticky mobile purchase bar */}
      <div
        data-sticky-buy
        className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-ink/95 backdrop-blur-xl lg:hidden"
      >
        <div className="rgb-line absolute inset-x-0 top-0" />
        <div className="flex items-center justify-between gap-4 px-4 py-3">
          <div className="min-w-0">
            <p dir="auto" className="truncate text-[12px] text-chalk">{product.name}</p>
            <p className="text-[11px] text-mist tabular-nums">
              {formatPrice(product.price, locale)} · {variant ?? product.kind}
            </p>
          </div>
          <button
            type="button"
            onClick={add}
            disabled={soldOut}
            data-cursor="cta"
            className="btn btn-primary h-11 shrink-0 px-5 disabled:opacity-40"
          >
            {soldOut ? chrome.pdp.stockOut : chrome.pdp.addToBag}
          </button>
        </div>
      </div>
    </>
  );
}
