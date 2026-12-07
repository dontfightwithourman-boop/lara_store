"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Star } from "@/components/icons";
import { useShop } from "@/components/shop-provider";
import { formatDecimal, formatNumber, formatPrice } from "@/lib/catalog";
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

  return (
    <Link
      href={path(`/product/${product.slug}`)}
      className="spotlight lift group relative flex flex-col border border-line-soft bg-ink-soft hover:border-line"
    >
      <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px scale-x-0 bg-gradient-to-r from-rgb-1 via-rgb-3 to-rgb-2 transition-transform duration-500 group-hover:scale-x-100" />
      <div className="shine relative aspect-[4/5] overflow-hidden bg-surface">
        <Image
          src={product.images[0]}
          alt={`${product.name} — ${product.kind}`}
          fill
          priority={priority}
          sizes="(min-width: 1280px) 300px, (min-width: 768px) 33vw, 50vw"
          className="object-cover transition-transform duration-[900ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.08] group-active:scale-[1.08]"
        />
        {product.badge && (
          <span className="absolute top-3 start-3 border border-white/15 bg-black/60 px-2 py-1 text-[9px] tracking-[0.1em] text-white/85 backdrop-blur">
            {product.badge}
          </span>
        )}
        <span className="absolute end-3 bottom-3 flex h-8 w-8 items-center justify-center border border-white/15 bg-black/55 text-white/80 opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight className="h-4 w-4 rtl-flip" />
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] tracking-[0.12em] text-dim uppercase">{product.kind}</span>
          <Rating value={product.rating} />
        </div>
        <h3 dir="auto" className="mt-2 font-display text-[16px] font-medium text-chalk">{product.name}</h3>
        <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-mist">{product.tagline}</p>
        <div className="mt-auto flex flex-wrap items-baseline gap-2 pt-4">
          <span className="text-[13px] text-chalk tabular-nums">
            {formatPrice(product.price, locale)}
          </span>
          {product.compareAt && (
            <span className="text-[11px] text-dim line-through tabular-nums">
              {formatPrice(product.compareAt, locale)}
            </span>
          )}
          {product.stock <= 10 && (
            <span className="ms-auto text-[10px] text-signal">{chrome.card.lowStock}</span>
          )}
        </div>
      </div>
    </Link>
  );
}
