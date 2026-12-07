"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { Close, Plus } from "@/components/icons";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { CategorySlug, Locale, ProductCopy, SpecGroup } from "@/lib/types";

interface AdminProduct {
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

const categories: { slug: CategorySlug; fa: string; en: string }[] = [
  { slug: "core-performance", fa: "سخت‌افزار اصلی", en: "Core performance" },
  { slug: "desk-setup", fa: "میز و چیدمان", en: "Desk & setup" },
  { slug: "comfort-ergonomics", fa: "راحتی و ارگونومی", en: "Comfort & ergonomics" },
  { slug: "bundles", fa: "ست‌های منتخب", en: "Bundles" },
];

const copy = {
  fa: {
    title: "محصولات",
    lead: "هر چیزی که اینجا می‌سازید یا ویرایش می‌کنید، بلافاصله در فروشگاه دیده می‌شود. محصول منتشرنشده در سایت نمایش داده نمی‌شود.",
    add: "محصول جدید",
    count: "محصول",
    empty: "هنوز محصولی در پایگاه داده نیست.",
    th: {
      product: "محصول",
      price: "قیمت",
      stock: "موجودی",
      published: "انتشار",
      featured: "منتخب",
      actions: "ویرایش",
    },
    yes: "بله",
    no: "نه",
    edit: "ویرایش",
    remove: "حذف",
    confirmDelete: "این محصول حذف شود؟ این کار برگشت‌پذیر نیست.",
    save: "ذخیره",
    saving: "در حال ذخیره…",
    cancel: "انصراف",
    newTitle: "محصول تازه",
    editTitle: "ویرایش محصول",
    sections: {
      basics: "اطلاعات پایه",
      pricing: "قیمت و موجودی",
      media: "تصویر و برچسب",
      persian: "محتوای فارسی",
      english: "محتوای انگلیسی",
    },
    field: {
      slug: "نشانی (slug)",
      slugHint: "فقط حروف کوچک انگلیسی، عدد و خط تیره. در آدرس محصول استفاده می‌شود.",
      category: "دسته",
      price: "قیمت (تومان)",
      compareAt: "قیمت پیش از تخفیف",
      stock: "موجودی",
      sort: "ترتیب نمایش",
      published: "منتشر شده",
      featured: "نمایش در انتخاب لارا",
      images: "تصویر محصول",
      imagesHint: "عکس‌ها را همین‌جا رها کنید یا انتخاب کنید. اولی تصویر اصلی است؛ با «تصویر اصلی» هر عکسی را جلو می‌برید.",
      drop: "عکس را اینجا رها کنید",
      dropHint: "یا کلیک کنید و از رایانه انتخاب کنید · JPEG، PNG، WebP تا ۸ مگابایت",
      uploading: "در حال بارگذاری…",
      uploadFailed: "بارگذاری عکس نشد. دوباره تلاش کنید.",
      cover: "تصویر اصلی",
      makeCover: "تصویر اصلی شود",
      removeImage: "حذف عکس",
      tags: "برچسب‌ها",
      tagsHint: "برای جست‌وجو، جدا شده با خط جدید یا ویرگول.",
      variants: "گزینه‌ها (مثلاً اندازه)",
      pairsWith: "محصول‌های پیشنهادی",
      pairsWithHint: "slug محصول‌هایی که کنار این محصول نشان داده می‌شوند.",
      name: "نام",
      kind: "نوع کوتاه",
      tagline: "یک خط معرفی",
      blurb: "توضیح کوتاه",
      badge: "برچسب گوشهٔ تصویر",
      description: "توضیحات بلند",
      descriptionHint: "هر خط یک پاراگراف.",
      highlights: "نکته‌های کلیدی",
      highlightsHint: "هر خط یک نکته.",
      specs: "مشخصات",
      specsHint: "هر خط: گروه | عنوان | مقدار",
      inTheBox: "درون جعبه",
      inTheBoxHint: "هر خط یک مورد.",
      variantLabel: "عنوان گزینه‌ها",
    },
    required: "نام فارسی و انگلیسی و slug لازم است.",
    invalidNumber: "قیمت و موجودی باید عدد باشند.",
    failed: "ذخیره نشد. ورودی‌ها را بررسی کنید.",
    loading: "در حال خواندن محصولات…",
  },
  en: {
    title: "Products",
    lead: "Anything you create or edit here is live in the storefront immediately. Unpublished products stay hidden.",
    add: "New product",
    count: "products",
    empty: "No products in the database yet.",
    th: {
      product: "Product",
      price: "Price",
      stock: "Stock",
      published: "Live",
      featured: "Featured",
      actions: "Edit",
    },
    yes: "Yes",
    no: "No",
    edit: "Edit",
    remove: "Delete",
    confirmDelete: "Delete this product? This cannot be undone.",
    save: "Save",
    saving: "Saving…",
    cancel: "Cancel",
    newTitle: "New product",
    editTitle: "Edit product",
    sections: {
      basics: "Basics",
      pricing: "Price & stock",
      media: "Media & tags",
      persian: "Persian content",
      english: "English content",
    },
    field: {
      slug: "Slug",
      slugHint: "Lowercase letters, numbers and dashes. Used in the product URL.",
      category: "Category",
      price: "Price (toman)",
      compareAt: "Compare-at price",
      stock: "Stock",
      sort: "Sort order",
      published: "Published",
      featured: "Show in the selection",
      images: "Product images",
      imagesHint: "Drop photos here or pick them from your computer. The first one is the cover; use “Make cover” to promote any photo.",
      drop: "Drop a photo here",
      dropHint: "or click to choose one · JPEG, PNG, WebP up to 8 MB",
      uploading: "Uploading…",
      uploadFailed: "The upload failed. Try again.",
      cover: "Cover",
      makeCover: "Make cover",
      removeImage: "Remove image",
      tags: "Tags",
      tagsHint: "For search, one per line or comma separated.",
      variants: "Variants (e.g. size)",
      pairsWith: "Pairs with",
      pairsWithHint: "Slugs of products to show beside this one.",
      name: "Name",
      kind: "Short kind",
      tagline: "One-line pitch",
      blurb: "Short description",
      badge: "Corner badge",
      description: "Long description",
      descriptionHint: "One paragraph per line.",
      highlights: "Highlights",
      highlightsHint: "One per line.",
      specs: "Specifications",
      specsHint: "One per line: group | label | value",
      inTheBox: "In the box",
      inTheBoxHint: "One per line.",
      variantLabel: "Variants label",
    },
    required: "A Persian name, an English name and a slug are required.",
    invalidNumber: "Price and stock must be numbers.",
    failed: "Could not save. Check the fields.",
    loading: "Loading products…",
  },
};

type Copy = (typeof copy)["fa"];

interface Draft {
  slug: string;
  category: CategorySlug;
  price: string;
  compareAt: string;
  stock: string;
  sortOrder: string;
  published: boolean;
  featured: boolean;
  images: string;
  tags: string;
  pairsWith: string;
  variants: string;
  fa: DraftCopy;
  en: DraftCopy;
}

interface DraftCopy {
  name: string;
  kind: string;
  tagline: string;
  blurb: string;
  badge: string;
  description: string;
  highlights: string;
  specs: string;
  inTheBox: string;
  variantLabel: string;
}

function lines(value: string) {
  return value
    .split(/\r?\n|,/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function paragraphs(value: string) {
  return value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function specsToText(specs: SpecGroup[]) {
  return specs
    .flatMap((group) => group.rows.map(([label, value]) => `${group.group} | ${label} | ${value}`))
    .join("\n");
}

function textToSpecs(value: string): SpecGroup[] {
  const grouped = new Map<string, [string, string][]>();
  for (const line of value.split(/\r?\n/)) {
    const parts = line.split("|").map((part) => part.trim());
    if (parts.length < 3) continue;
    const value = parts.slice(2).join(" | ");
    const key = parts[0] || "Other";
    const rows = grouped.get(key) ?? [];
    rows.push([parts[1], value]);
    grouped.set(key, rows);
  }
  return [...grouped.entries()].map(([group, rows]) => ({ group, rows }));
}

function draftCopyOf(copy: ProductCopy): DraftCopy {
  return {
    name: copy.name,
    kind: copy.kind,
    tagline: copy.tagline,
    blurb: copy.blurb,
    badge: copy.badge ?? "",
    description: copy.description.join("\n"),
    highlights: copy.highlights.join("\n"),
    specs: specsToText(copy.specs),
    inTheBox: copy.inTheBox.join("\n"),
    variantLabel: copy.variantLabel ?? "",
  };
}

const emptyCopy: DraftCopy = {
  name: "",
  kind: "",
  tagline: "",
  blurb: "",
  badge: "",
  description: "",
  highlights: "",
  specs: "",
  inTheBox: "",
  variantLabel: "",
};

function emptyDraft(sortOrder: number): Draft {
  return {
    slug: "",
    category: "core-performance",
    price: "",
    compareAt: "",
    stock: "0",
    sortOrder: String(sortOrder),
    published: true,
    featured: false,
    images: "",
    tags: "",
    pairsWith: "",
    variants: "",
    fa: { ...emptyCopy },
    en: { ...emptyCopy },
  };
}

function draftOf(product: AdminProduct): Draft {
  return {
    slug: product.slug,
    category: (product.category as CategorySlug) ?? "core-performance",
    price: String(product.price),
    compareAt: product.compareAt ? String(product.compareAt) : "",
    stock: String(product.stock),
    sortOrder: String(product.sortOrder),
    published: product.published,
    featured: product.featured,
    images: product.images.join("\n"),
    tags: product.tags.join("\n"),
    pairsWith: product.pairsWith.join("\n"),
    variants: product.variants.join("\n"),
    fa: draftCopyOf(product.fa),
    en: draftCopyOf(product.en),
  };
}

function copyPayload(copy: DraftCopy): ProductCopy {
  return {
    name: copy.name.trim(),
    kind: copy.kind.trim(),
    tagline: copy.tagline.trim(),
    blurb: copy.blurb.trim(),
    badge: copy.badge.trim(),
    description: paragraphs(copy.description),
    highlights: lines(copy.highlights),
    specs: textToSpecs(copy.specs),
    inTheBox: lines(copy.inTheBox),
    variantLabel: copy.variantLabel.trim(),
  };
}

function payloadOf(draft: Draft) {
  return {
    slug: draft.slug.trim(),
    category: draft.category,
    price: Number(draft.price),
    compareAt: draft.compareAt.trim() ? Number(draft.compareAt) : null,
    stock: Number(draft.stock),
    featured: draft.featured,
    published: draft.published,
    sortOrder: Number(draft.sortOrder),
    images: lines(draft.images),
    tags: lines(draft.tags),
    pairsWith: lines(draft.pairsWith),
    variants: lines(draft.variants),
    fa: copyPayload(draft.fa),
    en: copyPayload(draft.en),
  };
}

function ImageDropzone({
  value,
  onChange,
  t,
}: {
  value: string[];
  onChange: (next: string[]) => void;
  t: Copy;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function upload(files: File[]) {
    const images = files.filter((file) => file.type.startsWith("image/"));
    if (images.length === 0) return;
    setBusy(true);
    setError(null);
    const added: string[] = [];
    try {
      for (const file of images) {
        const body = new FormData();
        body.append("file", file);
        const response = await fetch("/api/admin/uploads", { method: "POST", body });
        if (!response.ok) throw new Error("upload_failed");
        const data = (await response.json()) as { url?: string };
        if (!data.url) throw new Error("upload_failed");
        added.push(data.url);
      }
      onChange([...value, ...added]);
    } catch {
      if (added.length > 0) onChange([...value, ...added]);
      setError(t.field.uploadFailed);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-1.5">
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          void upload([...event.dataTransfer.files]);
        }}
        disabled={busy}
        className={`group/drop flex w-full flex-col items-center justify-center gap-2 border border-dashed px-4 py-7 text-center transition-colors ${
          dragging
            ? "border-signal bg-signal-soft"
            : "border-line bg-ink hover:border-mist/40"
        } disabled:opacity-60`}
      >
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
            dragging ? "border-signal text-signal" : "border-line text-dim group-hover/drop:text-mist"
          }`}
        >
          <Plus className="h-4 w-4" />
        </span>
        <span className="text-[12px] text-mist">{busy ? t.field.uploading : t.field.drop}</span>
        <span className="text-[10px] leading-relaxed text-dim">{t.field.dropHint}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
        multiple
        className="hidden"
        onChange={(event) => {
          if (event.target.files) void upload([...event.target.files]);
          event.target.value = "";
        }}
      />

      {error && <p className="mt-2 text-[11px] text-signal">{error}</p>}

      {value.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {value.map((src, index) => (
            <li
              key={`${src}-${index}`}
              className="group/img relative h-[74px] w-[74px] overflow-hidden border border-line-soft bg-surface"
            >
              <Image src={src} alt="" fill sizes="74px" className="object-cover" />
              {index === 0 ? (
                <span className="absolute inset-x-0 bottom-0 bg-ink/80 py-0.5 text-center text-[9px] text-signal">
                  {t.field.cover}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    const next = [...value];
                    const [picked] = next.splice(index, 1);
                    next.unshift(picked);
                    onChange(next);
                  }}
                  className="absolute inset-x-0 bottom-0 bg-ink/85 py-0.5 text-center text-[9px] text-mist opacity-0 transition-opacity group-hover/img:opacity-100 focus-visible:opacity-100"
                >
                  {t.field.makeCover}
                </button>
              )}
              <button
                type="button"
                onClick={() => onChange(value.filter((_, position) => position !== index))}
                aria-label={t.field.removeImage}
                className="absolute end-0 top-0 flex h-5 w-5 items-center justify-center bg-ink/85 text-mist opacity-0 transition-opacity group-hover/img:opacity-100 hover:text-chalk focus-visible:opacity-100"
              >
                <Close className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function AdminProducts({ locale, onChanged }: { locale: Locale; onChanged?: () => void }) {
  const t: Copy = copy[locale];
  const [products, setProducts] = useState<AdminProduct[] | null>(null);
  const [editing, setEditing] = useState<{ draft: Draft; original: string | null } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/products", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { products: AdminProduct[] };
      setProducts(data.products);
    } catch {
      setError(t.failed);
    }
  }, [t.failed]);

  useEffect(() => {
    void load();
  }, [load]);

  async function save(product: AdminProduct, changes: Partial<AdminProduct>) {
    setBusy(product.slug);
    setError(null);
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.slug)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          slug: changes.slug ?? product.slug,
          category: changes.category ?? product.category,
          price: changes.price ?? product.price,
          compareAt: changes.compareAt ?? product.compareAt,
          stock: changes.stock ?? product.stock,
          featured: changes.featured ?? product.featured,
          published: changes.published ?? product.published,
          sortOrder: changes.sortOrder ?? product.sortOrder,
          images: changes.images ?? product.images,
          tags: changes.tags ?? product.tags,
          pairsWith: changes.pairsWith ?? product.pairsWith,
          variants: changes.variants ?? product.variants,
          fa: changes.fa ?? product.fa,
          en: changes.en ?? product.en,
        }),
      });
      if (!response.ok) {
        setError(t.failed);
        await load();
        return;
      }
      await load();
      onChanged?.();
    } catch {
      setError(t.failed);
    } finally {
      setBusy(null);
    }
  }

  async function remove(product: AdminProduct) {
    if (!window.confirm(t.confirmDelete)) return;
    setBusy(product.slug);
    try {
      const response = await fetch(`/api/admin/products/${encodeURIComponent(product.slug)}`, {
        method: "DELETE",
      });
      if (response.ok) {
        setProducts((current) => current?.filter((item) => item.slug !== product.slug) ?? null);
        onChanged?.();
      }
    } finally {
      setBusy(null);
    }
  }

  async function submit() {
    if (!editing) return;
    const payload = payloadOf(editing.draft);
    if (!payload.fa.name || !payload.en.name || !payload.slug) {
      setError(t.required);
      return;
    }
    if (!Number.isFinite(payload.price) || !Number.isFinite(payload.stock)) {
      setError(t.invalidNumber);
      return;
    }

    setBusy("editor");
    setError(null);
    try {
      const url = editing.original
        ? `/api/admin/products/${encodeURIComponent(editing.original)}`
        : "/api/admin/products";
      const response = await fetch(url, {
        method: editing.original ? "PATCH" : "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        const body = (await response.json().catch(() => null)) as { error?: string } | null;
        setError(body?.error === "slug_taken" ? "Slug already in use." : t.failed);
        return;
      }
      setEditing(null);
      await load();
      onChanged?.();
    } catch {
      setError(t.failed);
    } finally {
      setBusy(null);
    }
  }

  function setDraft(patch: Partial<Draft>) {
    setEditing((current) => (current ? { ...current, draft: { ...current.draft, ...patch } } : current));
  }

  function setCopy(localeKey: "fa" | "en", patch: Partial<DraftCopy>) {
    setEditing((current) =>
      current
        ? {
            ...current,
            draft: { ...current.draft, [localeKey]: { ...current.draft[localeKey], ...patch } },
          }
        : current,
    );
  }

  const inputClass =
    "w-full border border-line bg-ink px-3 py-2 text-[12.5px] text-chalk placeholder:text-dim focus:border-mist/40 focus:outline-none";
  const labelClass = "block text-[11px] text-dim";

  return (
    <section className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[16px]">{t.title}</h2>
          <p className="mt-1 max-w-[620px] text-[11.5px] leading-relaxed text-mist">{t.lead}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setError(null);
            setEditing({ draft: emptyDraft(products?.length ?? 0), original: null });
          }}
          className="btn btn-primary"
        >
          <Plus className="h-4 w-4" />
          {t.add}
        </button>
      </div>

      {error && (
        <p className="mt-4 border border-signal/40 bg-signal-soft px-3 py-2 text-[11.5px] text-signal">
          {error}
        </p>
      )}

      {products === null ? (
        <p className="mt-6 text-[11px] text-dim">{t.loading}</p>
      ) : products.length === 0 ? (
        <p className="mt-6 border border-line-soft p-6 text-[12px] text-mist">{t.empty}</p>
      ) : (
        <div className="mt-5 overflow-x-auto border border-line-soft">
          <table className="table-hover w-full min-w-[760px] border-collapse text-start">
            <thead>
              <tr className="border-b border-line text-[10px] tracking-[0.08em] text-dim uppercase">
                <th className="px-4 py-3 text-start font-normal">{t.th.product}</th>
                <th className="px-4 py-3 text-start font-normal">{t.th.price}</th>
                <th className="px-4 py-3 text-start font-normal">{t.th.stock}</th>
                <th className="px-4 py-3 text-start font-normal">{t.th.published}</th>
                <th className="px-4 py-3 text-start font-normal">{t.th.featured}</th>
                <th className="px-4 py-3 text-end font-normal">{t.th.actions}</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => {
                const name = locale === "fa" ? product.fa.name : product.en.name;
                return (
                  <tr key={product.slug} className="border-b border-line-soft last:border-b-0">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="relative h-11 w-11 shrink-0 overflow-hidden bg-surface">
                          {product.images[0] && (
                            <Image
                              src={product.images[0]}
                              alt={name}
                              fill
                              sizes="44px"
                              className="object-cover"
                            />
                          )}
                        </span>
                        <span className="min-w-0">
                          <span dir="auto" className="block truncate text-[12.5px] text-chalk">
                            {name}
                          </span>
                          <span dir="ltr" className="block truncate text-[10px] text-dim">
                            {product.slug}
                          </span>
                          {!product.published && (
                            <span className="text-[9px] text-signal">
                              {locale === "fa" ? "پیش‌نویس" : "Draft"}
                            </span>
                          )}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-[12px] text-mist tabular-nums">
                      {formatPrice(product.price, locale)}
                    </td>
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min={0}
                        defaultValue={product.stock}
                        disabled={busy === product.slug}
                        onBlur={(event) => {
                          const next = Number(event.target.value);
                          if (Number.isFinite(next) && next !== product.stock) {
                            void save(product, { stock: Math.max(0, Math.round(next)) });
                          }
                        }}
                        aria-label={t.th.stock}
                        className="w-20 border border-line bg-ink px-2 py-1 text-[12px] text-chalk tabular-nums focus:border-mist/40 focus:outline-none"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        aria-pressed={product.published}
                        disabled={busy === product.slug}
                        onClick={() => void save(product, { published: !product.published })}
                        className={`px-2 py-1 text-[10.5px] ${
                          product.published
                            ? "border border-signal/40 bg-signal-soft text-signal"
                            : "border border-line text-dim"
                        }`}
                      >
                        {product.published ? t.yes : t.no}
                      </button>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        aria-pressed={product.featured}
                        disabled={busy === product.slug}
                        onClick={() => void save(product, { featured: !product.featured })}
                        className={`px-2 py-1 text-[10.5px] ${
                          product.featured
                            ? "border border-signal/40 bg-signal-soft text-signal"
                            : "border border-line text-dim"
                        }`}
                      >
                        {product.featured ? t.yes : t.no}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-end">
                      <div className="inline-flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => {
                            setError(null);
                            setEditing({ draft: draftOf(product), original: product.slug });
                          }}
                          className="text-[11px] text-mist underline decoration-line underline-offset-4 hover:text-chalk"
                        >
                          {t.edit}
                        </button>
                        <button
                          type="button"
                          disabled={busy === product.slug}
                          onClick={() => void remove(product)}
                          className="text-[11px] text-dim underline decoration-line underline-offset-4 hover:text-signal"
                        >
                          {t.remove}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p className="mt-3 text-[10.5px] text-dim">
        {toLocaleDigits(products?.length ?? 0, locale)} {t.count}
      </p>

      {editing && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-[900px] border border-line bg-ink">
            <div className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-line bg-ink px-5 py-4">
              <h3 className="font-display text-[15px]">
                {editing.original ? t.editTitle : t.newTitle}
              </h3>
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label={t.cancel}
                className="flex h-8 w-8 items-center justify-center text-mist hover:text-chalk"
              >
                <Close className="h-4 w-4" />
              </button>
            </div>

            <div className="space-y-8 p-5">
              <section>
                <p className="eyebrow">{t.sections.basics}</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <label className={labelClass}>
                    {t.field.slug}
                    <input
                      dir="ltr"
                      value={editing.draft.slug}
                      onChange={(event) => setDraft({ slug: event.target.value.toLowerCase() })}
                      placeholder="wooting-60he"
                      className={`${inputClass} mt-1.5`}
                    />
                    <span className="mt-1 block text-[10px] text-dim">{t.field.slugHint}</span>
                  </label>
                  <label className={labelClass}>
                    {t.field.category}
                    <select
                      value={editing.draft.category}
                      onChange={(event) =>
                        setDraft({ category: event.target.value as CategorySlug })
                      }
                      className={`${inputClass} mt-1.5`}
                    >
                      {categories.map((category) => (
                        <option key={category.slug} value={category.slug}>
                          {locale === "fa" ? category.fa : category.en}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>

              <section>
                <p className="eyebrow">{t.sections.pricing}</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <label className={labelClass}>
                    {t.field.price}
                    <input
                      type="number"
                      min={0}
                      value={editing.draft.price}
                      onChange={(event) => setDraft({ price: event.target.value })}
                      className={`${inputClass} mt-1.5 tabular-nums`}
                    />
                  </label>
                  <label className={labelClass}>
                    {t.field.compareAt}
                    <input
                      type="number"
                      min={0}
                      value={editing.draft.compareAt}
                      onChange={(event) => setDraft({ compareAt: event.target.value })}
                      className={`${inputClass} mt-1.5 tabular-nums`}
                    />
                  </label>
                  <label className={labelClass}>
                    {t.field.stock}
                    <input
                      type="number"
                      min={0}
                      value={editing.draft.stock}
                      onChange={(event) => setDraft({ stock: event.target.value })}
                      className={`${inputClass} mt-1.5 tabular-nums`}
                    />
                  </label>
                  <label className={labelClass}>
                    {t.field.sort}
                    <input
                      type="number"
                      min={0}
                      value={editing.draft.sortOrder}
                      onChange={(event) => setDraft({ sortOrder: event.target.value })}
                      className={`${inputClass} mt-1.5 tabular-nums`}
                    />
                  </label>
                </div>
                <div className="mt-4 flex flex-wrap gap-5">
                  <label className="flex items-center gap-2 text-[12px] text-mist">
                    <input
                      type="checkbox"
                      checked={editing.draft.published}
                      onChange={(event) => setDraft({ published: event.target.checked })}
                    />
                    {t.field.published}
                  </label>
                  <label className="flex items-center gap-2 text-[12px] text-mist">
                    <input
                      type="checkbox"
                      checked={editing.draft.featured}
                      onChange={(event) => setDraft({ featured: event.target.checked })}
                    />
                    {t.field.featured}
                  </label>
                </div>
              </section>

              <section>
                <p className="eyebrow">{t.sections.media}</p>
                <div className="mt-3 grid gap-4 sm:grid-cols-2">
                  <div className={`${labelClass} sm:col-span-2`}>
                    <p>{t.field.images}</p>
                    <ImageDropzone
                      value={lines(editing.draft.images)}
                      onChange={(next) => setDraft({ images: next.join("\n") })}
                      t={t}
                    />
                    <span className="mt-2 block text-[10px] leading-relaxed text-dim">
                      {t.field.imagesHint}
                    </span>
                  </div>
                  <div className="grid gap-4">
                    <label className={labelClass}>
                      {t.field.tags}
                      <textarea
                        rows={2}
                        value={editing.draft.tags}
                        onChange={(event) => setDraft({ tags: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                      <span className="mt-1 block text-[10px] text-dim">{t.field.tagsHint}</span>
                    </label>
                    <label className={labelClass}>
                      {t.field.variants}
                      <input
                        value={editing.draft.variants}
                        onChange={(event) => setDraft({ variants: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                    </label>
                  </div>
                  <label className={labelClass}>
                    {t.field.pairsWith}
                    <input
                      dir="ltr"
                      value={editing.draft.pairsWith}
                      onChange={(event) => setDraft({ pairsWith: event.target.value })}
                      className={`${inputClass} mt-1.5`}
                    />
                    <span className="mt-1 block text-[10px] text-dim">{t.field.pairsWithHint}</span>
                  </label>
                </div>
              </section>

              {(["fa", "en"] as const).map((key) => (
                <section key={key}>
                  <p className="eyebrow">
                    {key === "fa" ? t.sections.persian : t.sections.english}
                  </p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <label className={labelClass}>
                      {t.field.name}
                      <input
                        dir={key === "fa" ? "rtl" : "ltr"}
                        value={editing.draft[key].name}
                        onChange={(event) => setCopy(key, { name: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                    </label>
                    <label className={labelClass}>
                      {t.field.kind}
                      <input
                        dir={key === "fa" ? "rtl" : "ltr"}
                        value={editing.draft[key].kind}
                        onChange={(event) => setCopy(key, { kind: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                    </label>
                    <label className={labelClass}>
                      {t.field.tagline}
                      <input
                        dir={key === "fa" ? "rtl" : "ltr"}
                        value={editing.draft[key].tagline}
                        onChange={(event) => setCopy(key, { tagline: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                    </label>
                    <label className={labelClass}>
                      {t.field.badge}
                      <input
                        dir={key === "fa" ? "rtl" : "ltr"}
                        value={editing.draft[key].badge}
                        onChange={(event) => setCopy(key, { badge: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                    </label>
                    <label className={`${labelClass} sm:col-span-2`}>
                      {t.field.blurb}
                      <textarea
                        dir={key === "fa" ? "rtl" : "ltr"}
                        rows={2}
                        value={editing.draft[key].blurb}
                        onChange={(event) => setCopy(key, { blurb: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                    </label>
                    <label className={`${labelClass} sm:col-span-2`}>
                      {t.field.description}
                      <textarea
                        dir={key === "fa" ? "rtl" : "ltr"}
                        rows={4}
                        value={editing.draft[key].description}
                        onChange={(event) => setCopy(key, { description: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                      <span className="mt-1 block text-[10px] text-dim">
                        {t.field.descriptionHint}
                      </span>
                    </label>
                    <label className={labelClass}>
                      {t.field.highlights}
                      <textarea
                        dir={key === "fa" ? "rtl" : "ltr"}
                        rows={3}
                        value={editing.draft[key].highlights}
                        onChange={(event) => setCopy(key, { highlights: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                      <span className="mt-1 block text-[10px] text-dim">
                        {t.field.highlightsHint}
                      </span>
                    </label>
                    <label className={labelClass}>
                      {t.field.inTheBox}
                      <textarea
                        dir={key === "fa" ? "rtl" : "ltr"}
                        rows={3}
                        value={editing.draft[key].inTheBox}
                        onChange={(event) => setCopy(key, { inTheBox: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                      <span className="mt-1 block text-[10px] text-dim">{t.field.inTheBoxHint}</span>
                    </label>
                    <label className={`${labelClass} sm:col-span-2`}>
                      {t.field.specs}
                      <textarea
                        dir={key === "fa" ? "rtl" : "ltr"}
                        rows={4}
                        value={editing.draft[key].specs}
                        onChange={(event) => setCopy(key, { specs: event.target.value })}
                        className={`${inputClass} mt-1.5 font-mono text-[11px]`}
                      />
                      <span className="mt-1 block text-[10px] text-dim">{t.field.specsHint}</span>
                    </label>
                    <label className={labelClass}>
                      {t.field.variantLabel}
                      <input
                        dir={key === "fa" ? "rtl" : "ltr"}
                        value={editing.draft[key].variantLabel}
                        onChange={(event) => setCopy(key, { variantLabel: event.target.value })}
                        className={`${inputClass} mt-1.5`}
                      />
                    </label>
                  </div>
                </section>
              ))}
            </div>

            <div className="sticky bottom-0 flex items-center justify-end gap-3 border-t border-line bg-ink px-5 py-4">
              <button type="button" onClick={() => setEditing(null)} className="btn btn-ghost">
                {t.cancel}
              </button>
              <button
                type="button"
                onClick={() => void submit()}
                disabled={busy === "editor"}
                className="btn btn-primary disabled:opacity-60"
              >
                {busy === "editor" ? t.saving : t.save}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
