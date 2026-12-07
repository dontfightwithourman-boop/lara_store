"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { useShop } from "@/components/shop-provider";
import { categoriesOf, toLocaleDigits } from "@/lib/catalog";
import type { CategorySlug } from "@/lib/types";

type SortKey = "featured" | "price-asc" | "price-desc" | "rating";

export function CollectionView({ initialCategory }: { initialCategory: CategorySlug | "all" }) {
  const { chrome, locale, path, products } = useShop();
  const params = useSearchParams();
  const query = params.get("q")?.trim() ?? "";

  const [category, setCategory] = useState<CategorySlug | "all">(initialCategory);
  const [band, setBand] = useState("all");
  const [sort, setSort] = useState<SortKey>("featured");
  const [inStockOnly, setInStockOnly] = useState(false);

  const categories = categoriesOf(locale);
  const all = products;

  const priceBands = [
    { id: "all", label: chrome.filters.anyPrice, min: 0, max: Infinity },
    { id: "under-5", label: chrome.filters.underFive, min: 0, max: 5_000_000 },
    { id: "5-12", label: chrome.filters.fiveToTwelve, min: 5_000_000, max: 12_000_000 },
    { id: "over-12", label: chrome.filters.overTwelve, min: 12_000_000, max: Infinity },
  ];

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: "featured", label: chrome.filters.featured },
    { key: "price-asc", label: chrome.filters.priceAsc },
    { key: "price-desc", label: chrome.filters.priceDesc },
    { key: "rating", label: chrome.filters.rating },
  ];

  const visible = useMemo(() => {
    const activeBand = priceBands.find((item) => item.id === band) ?? priceBands[0];
    const needle = query.toLowerCase();

    let list =
      category === "all" ? all : all.filter((product) => product.category === category);

    list = list.filter((product) => {
      if (inStockOnly && product.stock === 0) return false;
      if (product.price < activeBand.min) return false;
      if (activeBand.max !== Infinity && product.price > activeBand.max) return false;
      if (needle) {
        const haystack = [product.name, product.kind, product.tagline, product.blurb, ...product.tags]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      return true;
    });

    switch (sort) {
      case "price-asc":
        return [...list].sort((a, b) => a.price - b.price);
      case "price-desc":
        return [...list].sort((a, b) => b.price - a.price);
      case "rating":
        return [...list].sort((a, b) => b.rating - a.rating);
      default:
        return list;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category, band, sort, inStockOnly, query, all]);

  const activeFilters = band !== "all" || inStockOnly || query !== "";

  return (
    <div>
      <div className="flex flex-col gap-6 border-y border-line-soft py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setCategory("all")}
            aria-pressed={category === "all"}
            className="chip"
          >
            {chrome.filters.all}
          </button>
          {categories.map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => setCategory(item.slug)}
              aria-pressed={category === item.slug}
              className="chip"
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-[11px] text-mist">
            <span className="hidden sm:inline">{chrome.filters.price}</span>
            <select
              value={band}
              onChange={(event) => setBand(event.target.value)}
              className="select-quiet"
            >
              {priceBands.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-[11px] text-mist">
            <span className="hidden sm:inline">{chrome.filters.sort}</span>
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="select-quiet"
            >
              {sortOptions.map((option) => (
                <option key={option.key} value={option.key}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setInStockOnly((value) => !value)}
            aria-pressed={inStockOnly}
            className="border border-line px-2.5 py-1.5 text-[11px] text-mist transition-colors hover:border-mist/40 hover:text-chalk aria-pressed:border-signal aria-pressed:text-signal"
          >
            {chrome.filters.inStock}
          </button>

          {activeFilters && (
            <button
              type="button"
              onClick={() => {
                setBand("all");
                setInStockOnly(false);
                setCategory(initialCategory);
              }}
              className="text-[11px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
            >
              {chrome.filters.reset}
            </button>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <p className="text-[11px] text-dim">
          {toLocaleDigits(visible.length, locale)} {chrome.common.products}
          {query && (
            <>
              {" "}
              {chrome.common.for} <span className="text-mist">«{query}»</span>
            </>
          )}
        </p>
        <Link
          href={path("/guide")}
          className="hidden text-[11px] text-dim transition-colors hover:text-chalk sm:block"
        >
          {chrome.filters.guide}
        </Link>
      </div>

      {visible.length === 0 ? (
        <div className="mt-10 border border-line-soft p-12 text-center">
          <p className="font-display text-[20px] text-chalk">{chrome.filters.emptyTitle}</p>
          <p className="mt-2 text-[13px] text-mist">{chrome.filters.emptyBody}</p>
          <button
            type="button"
            onClick={() => {
              setBand("all");
              setInStockOnly(false);
              setCategory("all");
              setSort("featured");
            }}
            className="btn btn-ghost mt-6"
          >
            {chrome.filters.showAll}
          </button>
        </div>
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((product, index) => (
            <ProductCard key={product.slug} product={product} priority={index < 4} />
          ))}
        </div>
      )}
    </div>
  );
}
