import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CollectionView } from "@/components/collection-view";
import { categoriesOf } from "@/lib/catalog";
import { getChrome } from "@/lib/chrome";
import { href, isLocale } from "@/lib/i18n";
import type { CategorySlug } from "@/lib/types";

const copy = {
  fa: {
    all: {
      eyebrow: "مجموعه",
      title: "نُه محصول. بدون پرکننده.",
      description:
        "همه‌چیزهایی که الان می‌فروشیم، در یک صفحه. هر محصول اینجاست چون خودمان می‌خریدیمش — و چون از آزمونی رد شده که جایگزینش رد نشد.",
    },
    "core-performance": {
      eyebrow: "۰۱ · سخت‌افزار اصلی",
      title: "چیزهایی که هر ثانیه لمس می‌کنید.",
      description:
        "ماوس، کیبورد، هدست. همین‌ها تعیین می‌کنند یک بازی دقیق حس شود یا کمی کج؛ و هیچ نرم‌افزاری فرم بد را درست نمی‌کند.",
    },
    "desk-setup": {
      eyebrow: "۰۲ · میز و چیدمان",
      title: "نیمهٔ آرام چیدمان.",
      description:
        "سطح، ارتفاع و مرتب بودن کابل‌ها. بیشترش دیده نمی‌شود و همان چیزی است که میز کارآمد را از میزی که مدام جابه‌جا می‌کنید جدا می‌کند.",
    },
    "comfort-ergonomics": {
      eyebrow: "۰۳ · راحتی و ارگونومی",
      title: "پشتیبانی‌ای که فراموشش می‌کنید.",
      description:
        "نشستن‌های طولانی، چه بخواهید چه نه، یک ورزش استقامتی‌اند. این‌ها قطعاتی هستند که مچ، کمر و گوشتان را از سر راه برمی‌دارند.",
    },
    bundles: {
      eyebrow: "۰۴ · ست‌های منتخب",
      title: "سه قطعه که به هم تعلق دارند.",
      description:
        "ترکیب‌هایی که برای یک دوست می‌چیدیم، با قیمتی کمتر از جمع اجزایش. هیچ قطعهٔ پرکننده‌ای برای بزرگ‌تر نشان دادن تخفیف نداریم.",
    },
  },
  en: {
    all: {
      eyebrow: "The catalogue",
      title: "Nine products. No filler.",
      description:
        "Everything we currently sell, in one place. Each item is here because we would buy it ourselves — and because it survived testing the alternative did not.",
    },
    "core-performance": {
      eyebrow: "01 · Core performance",
      title: "The things you touch every second.",
      description:
        "Mouse, keyboard, headset. These decide whether a session feels precise or slightly off, and no amount of software fixes a bad shape.",
    },
    "desk-setup": {
      eyebrow: "02 · Desk & setup",
      title: "The quiet half of the setup.",
      description:
        "Surfaces, height and cable management. Mostly invisible, and the difference between a desk that works and one you keep rearranging.",
    },
    "comfort-ergonomics": {
      eyebrow: "03 · Comfort & ergonomics",
      title: "Support you stop noticing.",
      description:
        "Long sessions are an endurance sport whether you planned for it or not. These are the pieces that keep your wrists, back and ears out of the way.",
    },
    bundles: {
      eyebrow: "04 · Curated bundles",
      title: "Three pieces that belong together.",
      description:
        "Configurations we would build for a friend, priced below the sum of their parts. No filler items to make the saving look bigger.",
    },
  },
};

// Products are editable from the dashboard, so collection pages are rendered
// on demand rather than frozen at build time.
export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return { title: "Not found" };
  const table: (typeof copy)["fa"] = copy[locale];
  const entry = table[slug as keyof typeof table];
  if (!entry) return { title: "Not found" };
  return {
    title: entry.title,
    description: entry.description,
    alternates: {
      canonical: `/${locale}/collections/${slug}`,
      languages: {
        fa: `/fa/collections/${slug}`,
        en: `/en/collections/${slug}`,
      },
    },
  };
}

export default async function CollectionPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const table: (typeof copy)["fa"] = copy[locale];
  const entry = table[slug as keyof typeof table];
  if (!entry) notFound();

  const initialCategory = (slug === "all" ? "all" : slug) as CategorySlug | "all";
  const categoryName =
    slug === "all" ? chrome.common.allProducts : categoriesOf(locale).find((c) => c.slug === slug)?.name;

  return (
    <div className="shell py-10 md:py-14">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[11px] text-dim">
        <Link href={href(locale, "/")} className="transition-colors hover:text-chalk">
          {chrome.common.home}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="text-mist">{categoryName}</span>
      </nav>

      <header className="mt-8 max-w-[760px]">
        <p className="eyebrow">{entry.eyebrow}</p>
        <h1 className="mt-4 font-display text-[clamp(2rem,4.8vw,3.3rem)] leading-[1.1]">
          {entry.title}
        </h1>
        <p className="mt-5 max-w-[600px] text-[14px] leading-[2] text-mist">{entry.description}</p>
      </header>

      <div className="mt-10">
        <Suspense
          fallback={
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} className="border border-line-soft">
                  <div className="aspect-[4/5] animate-pulse bg-surface" />
                  <div className="space-y-2 p-4">
                    <div className="h-3 w-1/3 animate-pulse bg-surface-2" />
                    <div className="h-4 w-2/3 animate-pulse bg-surface-2" />
                  </div>
                </div>
              ))}
            </div>
          }
        >
          <CollectionView initialCategory={initialCategory} />
        </Suspense>
      </div>

      <p className="mt-12 border-t border-line-soft pt-6 text-[11px] text-dim">{chrome.filtersNote}</p>
    </div>
  );
}
