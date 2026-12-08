"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Star } from "@/components/icons";
import { useCart } from "@/components/cart-provider";
import { useShop } from "@/components/shop-provider";
import { formatDecimal, formatNumber, formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export function Rating({
  value,
  count,
  className = "",
}: {
  value: number;
  count?: number;
  className?: string;
}) {
  const { locale } = useShop();
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span className="flex items-center gap-0.5 text-signal" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} filled={star <= Math.round(value)} className="h-3 w-3" />
        ))}
      </span>
      <span className="text-[11px] text-dim tabular-nums">
        {formatDecimal(value, locale)}
        {count !== undefined ? ` (${formatNumber(count, locale)})` : ""}
      </span>
    </span>
  );
}

export function ProductCard({
  product,
  priority = false,
}: {
  product: Product;
  priority?: boolean;
}) {
  const { chrome, locale, path } = useShop();
  const { addLine } = useCart();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const soldOut = product.stock <= 0;
  const lowStock = !soldOut && product.stock <= 10;

  function add() {
    if (soldOut) return;
    addLine({
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      variant: product.variants?.[0],
      stock: product.stock,
    });
    setAdded(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAdded(false), 2000);
  }

  return (
    <article
      data-cursor={soldOut ? "disabled" : "product"}
      className="group relative flex flex-col overflow-hidden rounded-card border border-line-soft bg-surface shadow-[var(--shadow-card)] transition-[transform,box-shadow,border-color] duration-300 [transition-timing-function:var(--ease-out-soft)] hover:-translate-y-1 hover:border-line hover:shadow-[var(--shadow-card-hover)] focus-within:-translate-y-1 focus-within:shadow-[var(--shadow-card-hover)]">
      <Link
        href={path(`/product/${product.slug}`)}
        data-cursor={soldOut ? "disabled" : "product"}
        data-cursor-label={
          soldOut ? undefined : locale === "fa" ? "مشاهده محصول" : "View product"
        }
        className="block"
      >
        <div className="relative aspect-square overflow-hidden bg-surface-2">
          <Image
            src={product.images[0]}
            alt={`${product.name} — ${product.kind}`}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw"
            className="object-cover transition-transform duration-[900ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.05] group-active:scale-[1.05]"
          />
          {product.badge && (
            <span className="absolute top-3 start-3 rounded-pill bg-ink/80 px-2.5 py-1 text-[9px] tracking-[0.08em] text-chalk backdrop-blur">
              {product.badge}
            </span>
          )}
          {(soldOut || lowStock) && (
            <span
              className={`absolute top-3 end-3 rounded-pill px-2.5 py-1 text-[9px] tracking-[0.06em] backdrop-blur ${
                soldOut ? "bg-ink/80 text-chalk" : "bg-signal/90 text-white"
              }`}
            >
              {soldOut
                ? chrome.card.soldOut
                : `${chrome.card.lowStock} · ${toLocaleDigits(product.stock, locale)}`}
            </span>
          )}
          <span className="absolute end-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-pill bg-ink/70 text-chalk opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
            <ArrowUpRight className="h-4 w-4 rtl-flip" />
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate text-[9px] tracking-[0.1em] text-dim uppercase sm:text-[10px] sm:tracking-[0.12em]">
            {product.kind}
          </span>
          {/* Wrapper hides the rating on phones, where two cards share the row. */}
          <span className="hidden sm:inline-flex">
            <Rating value={product.rating} count={product.reviewCount} />
          </span>
        </div>

        <Link
          href={path(`/product/${product.slug}`)}
          data-cursor="link"
          className="mt-1.5 sm:mt-2"
        >
          <h3
            dir="auto"
            className="line-clamp-2 font-display text-[15px] font-medium leading-snug text-chalk transition-colors group-hover:text-chalk/80 sm:text-[16px]"
          >
            {product.name}
          </h3>
        </Link>
        <p className="mt-1 hidden line-clamp-2 text-[12px] leading-relaxed text-mist sm:block">
          {product.tagline}
        </p>

        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-2.5 sm:pt-4">
          <span className="font-display text-[15px] text-chalk tabular-nums sm:text-[18px]">
            {formatPrice(product.price, locale)}
          </span>
          {product.compareAt !== undefined && product.compareAt > product.price && (
            <span className="text-[10px] text-dim line-through tabular-nums sm:text-[11px]">
              {formatPrice(product.compareAt, locale)}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={add}
          disabled={soldOut}
          data-cursor="cta"
          className={`btn mt-2.5 h-11 w-full rounded-btn px-2 text-[11px] disabled:cursor-not-allowed disabled:opacity-50 sm:mt-3 sm:px-4 sm:text-[12px] ${
            added ? "btn-ghost border-signal text-signal" : "btn-primary"
          }`}
        >
          {added ? (
            <>
              <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              {chrome.card.added}
            </>
          ) : soldOut ? (
            chrome.card.soldOut
          ) : (
            chrome.card.add
          )}
        </button>
      </div>
    </article>
  );
}
