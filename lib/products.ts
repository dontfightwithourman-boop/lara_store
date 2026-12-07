import type { Product as ProductRow } from "@prisma/client";
import { catalogs } from "@/lib/catalog";
import { extraSeedProducts } from "@/lib/catalog.seed";
import { prisma } from "@/lib/db";
import type { CategorySlug, Locale, Product, ProductCopy, SpecGroup } from "@/lib/types";

/**
 * Products live in the database so the store owner can add and edit them from
 * the dashboard. The bilingual catalogue files are the original seed: they are
 * copied in once, on the first read, and never overwrite later edits.
 */

export const EMPTY_COPY: ProductCopy = {
  name: "",
  kind: "",
  tagline: "",
  blurb: "",
  description: [],
  highlights: [],
  specs: [],
  inTheBox: [],
};

export class ProductError extends Error {
  code: string;

  constructor(code: string) {
    super(code);
    this.code = code;
  }
}

function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return (parsed ?? fallback) as T;
  } catch {
    return fallback;
  }
}

function specGroups(value: unknown): SpecGroup[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((group): group is { group?: unknown; rows?: unknown } => Boolean(group && typeof group === "object"))
    .map((group) => ({
      group: String(group.group ?? ""),
      rows: Array.isArray(group.rows)
        ? (group.rows.filter(
            (row) => Array.isArray(row) && row.length >= 2,
          ) as [string, string][])
        : [],
    }))
    .filter((group) => group.group || group.rows.length > 0);
}

function copyOf(raw: string, base: ProductCopy): ProductCopy {
  const parsed = parseJson<Partial<ProductCopy>>(raw, {});
  return {
    name: parsed.name || base.name,
    kind: parsed.kind || base.kind,
    tagline: parsed.tagline || base.tagline,
    blurb: parsed.blurb || base.blurb,
    badge: parsed.badge || base.badge,
    description: parsed.description?.length ? parsed.description : base.description,
    highlights: parsed.highlights?.length ? parsed.highlights : base.highlights,
    specs: parsed.specs?.length ? specGroups(parsed.specs) : base.specs,
    inTheBox: parsed.inTheBox?.length ? parsed.inTheBox : base.inTheBox,
    variantLabel: parsed.variantLabel || base.variantLabel,
  };
}

/** Database row → the shape every storefront component already understands. */
export function productFromRow(row: ProductRow, locale: Locale): Product {
  const otherRaw = locale === "fa" ? row.en : row.fa;
  const ownRaw = locale === "fa" ? row.fa : row.en;
  const other = copyOf(otherRaw, EMPTY_COPY);
  const copy = copyOf(ownRaw, other);

  return {
    slug: row.slug,
    name: copy.name || row.slug,
    kind: copy.kind,
    category: row.category as CategorySlug,
    price: row.price,
    compareAt: row.compareAt ?? undefined,
    tagline: copy.tagline,
    blurb: copy.blurb,
    badge: copy.badge || undefined,
    images: (() => {
      const images = parseJson<string[]>(row.images, []);
      return images.length > 0 ? images : ["/images/hero.jpg"];
    })(),
    stock: row.stock,
    rating: row.rating,
    reviewCount: row.reviewCount,
    featured: row.featured,
    description: copy.description,
    highlights: copy.highlights,
    specs: copy.specs,
    inTheBox: copy.inTheBox,
    variantLabel: copy.variantLabel,
    variants: parseJson<string[]>(row.variants, []),
    tags: parseJson<string[]>(row.tags, []),
    pairsWith: parseJson<string[]>(row.pairsWith, []),
    reviews: [],
  };
}

function copyFromCatalog(product: Product): ProductCopy {
  return {
    name: product.name,
    kind: product.kind,
    tagline: product.tagline,
    blurb: product.blurb,
    badge: product.badge,
    description: product.description,
    highlights: product.highlights,
    specs: product.specs,
    inTheBox: product.inTheBox,
    variantLabel: product.variantLabel,
  };
}

async function seedProducts() {
  if ((await prisma.product.count()) > 0) return;

  // The original catalogue plus products added later, both kept in code so a
  // fresh database (including `npm run db:reset`) gets the whole catalogue.
  const faProducts = [...catalogs.fa.products, ...extraSeedProducts.fa];
  const enProducts = [...catalogs.en.products, ...extraSeedProducts.en];

  const rows = faProducts.map((faProduct, index) => {
    const enProduct = enProducts.find((item) => item.slug === faProduct.slug) ?? faProduct;
    return {
      slug: faProduct.slug,
      category: faProduct.category,
      price: faProduct.price,
      compareAt: faProduct.compareAt ?? null,
      stock: faProduct.stock,
      rating: faProduct.rating,
      reviewCount: faProduct.reviewCount,
      featured: Boolean(faProduct.featured),
      published: true,
      sortOrder: index,
      images: JSON.stringify(faProduct.images),
      tags: JSON.stringify(faProduct.tags),
      pairsWith: JSON.stringify(faProduct.pairsWith),
      variants: JSON.stringify(faProduct.variants ?? []),
      fa: JSON.stringify(copyFromCatalog(faProduct)),
      en: JSON.stringify(copyFromCatalog(enProduct)),
    };
  });

  for (const data of rows) {
    try {
      await prisma.product.create({ data });
    } catch (error) {
      // Another request may have seeded the same row first.
      if ((error as { code?: string }).code !== "P2002") throw error;
    }
  }
}

/**
 * Every storefront page reads the catalogue, so rows are kept for a few seconds
 * between requests instead of hitting SQLite on each render. Dashboard writes
 * clear the cache, so edits still show up immediately.
 */
const CACHE_TTL = 15_000;
let rowsCache: { rows: ProductRow[]; at: number } | null = null;

async function productRows(): Promise<ProductRow[]> {
  const now = Date.now();
  if (rowsCache && now - rowsCache.at < CACHE_TTL) return rowsCache.rows;
  const rows = await prisma.product.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  rowsCache = { rows, at: now };
  return rows;
}

export function invalidateProducts() {
  rowsCache = null;
}

let seeding: Promise<void> | null = null;

async function ensureProducts() {
  if (!seeding) {
    seeding = seedProducts().catch((error) => {
      seeding = null;
      throw error;
    });
  }
  await seeding;
}

export async function listProducts(
  locale: Locale,
  options: { includeUnpublished?: boolean } = {},
): Promise<Product[]> {
  await ensureProducts();
  const rows = await productRows();
  const visible = options.includeUnpublished ? rows : rows.filter((row) => row.published);
  return visible.map((row) => productFromRow(row, locale));
}

export async function findProduct(
  locale: Locale,
  slug: string,
  options: { includeUnpublished?: boolean } = {},
): Promise<Product | undefined> {
  await ensureProducts();
  const row = (await productRows()).find((item) => item.slug === slug);
  if (!row) return undefined;
  if (!row.published && !options.includeUnpublished) return undefined;
  return productFromRow(row, locale);
}

export interface AdminProduct {
  slug: string;
  category: string;
  price: number;
  compareAt: number | null;
  stock: number;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  images: string[];
  tags: string[];
  pairsWith: string[];
  variants: string[];
  fa: ProductCopy;
  en: ProductCopy;
  updatedAt: string;
}

export function adminProductFromRow(row: ProductRow): AdminProduct {
  return {
    slug: row.slug,
    category: row.category,
    price: row.price,
    compareAt: row.compareAt,
    stock: row.stock,
    featured: row.featured,
    published: row.published,
    sortOrder: row.sortOrder,
    images: parseJson<string[]>(row.images, []),
    tags: parseJson<string[]>(row.tags, []),
    pairsWith: parseJson<string[]>(row.pairsWith, []),
    variants: parseJson<string[]>(row.variants, []),
    fa: copyOf(row.fa, EMPTY_COPY),
    en: copyOf(row.en, EMPTY_COPY),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export async function listAdminProducts(): Promise<AdminProduct[]> {
  await ensureProducts();
  const rows = await productRows();
  return rows.map(adminProductFromRow);
}

export interface ProductInput {
  slug: string;
  category: string;
  price: number;
  compareAt: number | null;
  stock: number;
  featured: boolean;
  published: boolean;
  sortOrder: number;
  images: string[];
  tags: string[];
  pairsWith: string[];
  variants: string[];
  fa: ProductCopy;
  en: ProductCopy;
}

function rowData(input: ProductInput) {
  return {
    category: input.category,
    price: input.price,
    compareAt: input.compareAt,
    stock: input.stock,
    featured: input.featured,
    published: input.published,
    sortOrder: input.sortOrder,
    images: JSON.stringify(input.images),
    tags: JSON.stringify(input.tags),
    pairsWith: JSON.stringify(input.pairsWith),
    variants: JSON.stringify(input.variants),
    fa: JSON.stringify(input.fa),
    en: JSON.stringify(input.en),
  };
}

export async function createProduct(input: ProductInput): Promise<AdminProduct> {
  try {
    const row = await prisma.product.create({
      data: { slug: input.slug, ...rowData(input) },
    });
    invalidateProducts();
    return adminProductFromRow(row);
  } catch (error) {
    if ((error as { code?: string }).code === "P2002") throw new ProductError("slug_taken");
    throw error;
  }
}

export async function updateProduct(slug: string, input: ProductInput): Promise<AdminProduct> {
  const existing = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
  if (!existing) throw new ProductError("not_found");
  const row = await prisma.product.update({ where: { slug }, data: rowData(input) });
  invalidateProducts();
  return adminProductFromRow(row);
}

export async function deleteProduct(slug: string) {
  const existing = await prisma.product.findUnique({ where: { slug }, select: { id: true } });
  if (!existing) throw new ProductError("not_found");
  await prisma.product.delete({ where: { slug } });
  invalidateProducts();
}
