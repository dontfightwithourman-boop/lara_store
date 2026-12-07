import { enCatalog } from "@/lib/catalog.en";
import { faCatalog } from "@/lib/catalog.fa";
import type { Catalog, Category, CategorySlug, Locale, Product } from "@/lib/types";

export const catalogs: Record<Locale, Catalog> = {
  fa: faCatalog,
  en: enCatalog,
};

/** Free delivery threshold, in toman. */
export const FREE_SHIPPING_THRESHOLD = 12_000_000;
/** Flat Pishtaz delivery fee, in toman. */
export const STANDARD_SHIPPING = 450_000;

export function getCatalog(locale: Locale) {
  return catalogs[locale];
}

export function productsOf(locale: Locale) {
  return catalogs[locale].products;
}

export function categoriesOf(locale: Locale) {
  return catalogs[locale].categories;
}

export function getProduct(locale: Locale, slug: string): Product | undefined {
  return catalogs[locale].products.find((product) => product.slug === slug);
}

export function getProductsByCategory(locale: Locale, slug: CategorySlug) {
  return catalogs[locale].products.filter((product) => product.category === slug);
}

export function featuredProducts(locale: Locale) {
  return catalogs[locale].products.filter((product) => product.featured);
}

export function categoryOf(locale: Locale, slug: CategorySlug): Category | undefined {
  return catalogs[locale].categories.find((category) => category.slug === slug);
}

const faDigits = "۰۱۲۳۴۵۶۷۸۹";

/** Persian/Arabic keyboard variants and ZWNJ are normalised so search matches. */
function normalise(value: string) {
  return value
    .toLowerCase()
    .replace(/[يى]/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/[‌\u200c\u200f\u200e]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function searchProducts(locale: Locale, query: string) {
  const needle = normalise(query);
  if (!needle) return [];
  return catalogs[locale].products
    .map((product) => {
      const haystack = normalise(
        [
          product.name,
          product.kind,
          product.tagline,
          product.blurb,
          product.category,
          ...product.tags,
          ...product.variants ?? [],
        ].join(" "),
      );
      const nameHit = normalise(product.name).includes(needle);
      const score = nameHit ? 2 : haystack.includes(needle) ? 1 : 0;
      return { product, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.product.rating - a.product.rating)
    .map((entry) => entry.product);
}

export function formatPrice(value: number, locale: Locale) {
  if (locale === "fa") {
    const digits = new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 0 }).format(value);
    return `${digits}\u00A0تومان`;
  }
  return `${new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(value)}\u00A0T`;
}

/** Compact toman label for charts and KPI cards. */
export function formatCompactPrice(value: number, locale: Locale) {
  const millions = value / 1_000_000;
  const rounded = Math.round(millions * 10) / 10;
  if (locale === "fa") {
    return `${new Intl.NumberFormat("fa-IR", { maximumFractionDigits: 1 }).format(rounded)}\u00A0م`;
  }
  return `${rounded}M`;
}

export function formatNumber(value: number, locale: Locale, options?: Intl.NumberFormatOptions) {
  return new Intl.NumberFormat(locale === "fa" ? "fa-IR" : "en-US", options).format(value);
}

/** One decimal place with the locale's own separator (۴٫۸ / 4.8). */
export function formatDecimal(value: number, locale: Locale) {
  return formatNumber(value, locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

export function toLocaleDigits(value: string | number, locale: Locale) {
  const text = String(value);
  if (locale === "en") return text;
  return text.replace(/[0-9]/g, (digit) => faDigits[Number(digit)]);
}

export function priceInWords(value: number, locale: Locale) {
  return locale === "fa"
    ? `${new Intl.NumberFormat("fa-IR").format(value)} تومان`
    : `${new Intl.NumberFormat("en-US").format(value)} toman`;
}
