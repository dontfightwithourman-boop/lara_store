"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Close, Search } from "@/components/icons";
import { useShop } from "@/components/shop-provider";
import { formatPrice } from "@/lib/catalog";
import { normalizeSearch } from "@/lib/search";

export function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { chrome, locale, path, products } = useShop();
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const needle = normalizeSearch(query);
    if (!needle) return [];
    return products
      .filter((product) =>
        normalizeSearch([product.name, product.kind, product.tagline, product.blurb, ...product.tags]
          .join(" ")).includes(needle),
      )
      .slice(0, 5);
  }, [products, query]);
  const popular = useMemo(() => {
    const featured = products.filter((product) => product.featured);
    return (featured.length > 0 ? featured : products).slice(0, 3);
  }, [products]);

  useEffect(() => {
    if (!open) return;
    const timer = window.setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = original;
    };
  }, [open, onClose]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  if (!open) return null;

  const shown = query.trim() ? results : popular;

  return (
    <div className="fixed inset-0 z-[60]">
      <button
        type="button"
        aria-label={chrome.search.close}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
      />
      <div className="fade-in relative border-b border-line bg-ink">
        <div className="rgb-line absolute inset-x-0 bottom-0" />
        <div className="shell py-5 md:py-7">
          <div className="flex items-center gap-4 border-b border-line pb-4">
            <Search className="h-5 w-5 shrink-0 text-dim" />
            <input
              ref={inputRef}
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder={chrome.search.placeholder}
              aria-label={chrome.search.label}
              className="w-full bg-transparent text-[17px] text-chalk placeholder:text-dim focus:outline-none md:text-[22px]"
            />
            <button
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-line text-mist transition-colors hover:text-chalk"
              aria-label={chrome.search.close}
            >
              <Close className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid gap-8 md:grid-cols-[1fr_260px]">
            <div>
              <p className="eyebrow">
                {query.trim() ? `${chrome.search.resultsFor} «${query.trim()}»` : chrome.search.selection}
              </p>
              {shown.length === 0 ? (
                <p className="mt-4 text-[13px] text-mist">{chrome.search.empty}</p>
              ) : (
                <ul className="mt-2">
                  {shown.map((product) => (
                    <li key={product.slug}>
                      <Link
                        href={path(`/product/${product.slug}`)}
                        onClick={onClose}
                        className="group flex items-center gap-4 border-b border-line-soft py-3 transition-colors hover:bg-surface/60"
                      >
                        <span className="relative h-14 w-14 shrink-0 overflow-hidden bg-surface">
                          <Image
                            src={product.images[0]}
                            alt={product.name}
                            fill
                            sizes="56px"
                            className="object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span dir="auto" className="block text-[14px] text-chalk">{product.name}</span>
                          <span className="block truncate text-[12px] text-dim">
                            {product.kind} · {product.tagline}
                          </span>
                        </span>
                        <span className="shrink-0 text-[12px] text-mist tabular-nums">
                          {formatPrice(product.price, locale)}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {query.trim() && (
                <Link
                  href={`${path("/collections/all")}?q=${encodeURIComponent(query.trim())}`}
                  onClick={onClose}
                  className="link-quiet mt-5 inline-block text-[12px]"
                >
                  {chrome.search.seeAll}
                </Link>
              )}
            </div>

            <div className="border-t border-line-soft pt-5 md:border-t-0 md:border-s md:pt-0 md:ps-8">
              <p className="eyebrow">{chrome.search.try}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {chrome.search.suggestions.map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setQuery(item)}
                    className="chip"
                  >
                    {item}
                  </button>
                ))}
              </div>
              <p className="mt-6 text-[12px] leading-relaxed text-dim">{chrome.search.note}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
