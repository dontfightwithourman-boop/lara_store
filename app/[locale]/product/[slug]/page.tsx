import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Card, Shield, Sparkle } from "@/components/icons";
import { LatencyRing, SensorSweep, Waveform } from "@/components/motion";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { ProductPurchase } from "@/components/product-purchase";
import { ProductReviews } from "@/components/product-reviews";
import { accountCopy } from "@/lib/account-copy";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { categoryOf, formatDecimal, formatNumber, formatPrice, toLocaleDigits } from "@/lib/catalog";
import { findProduct, listProducts } from "@/lib/products";
import { getChrome } from "@/lib/chrome";
import { href, isLocale, locales } from "@/lib/i18n";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return { title: "Not found" };
  const product = await findProduct(locale, slug);
  if (!product) return { title: "Not found" };

  return {
    title: `${product.name} — ${product.kind}`,
    description: product.blurb,
    alternates: {
      canonical: `/${locale}/product/${slug}`,
      languages: { fa: `/fa/product/${slug}`, en: `/en/product/${slug}` },
    },
    openGraph: {
      title: `${product.name} — ${product.kind}`,
      description: product.blurb,
      images: [{ url: product.images[0] }],
      type: "website",
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale: raw, slug } = await params;
  if (!isLocale(raw)) notFound();
  const locale = raw;
  const chrome = getChrome(locale);
  const product = await findProduct(locale, slug);
  if (!product) notFound();

  const user = await getCurrentUser();
  const reviews = await prisma.review.findMany({
    where: {
      productSlug: slug,
      OR: [{ status: "APPROVED" }, ...(user ? [{ userId: user.id }] : [])],
    },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: {
      id: true,
      userId: true,
      rating: true,
      title: true,
      body: true,
      status: true,
      verified: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });

  const reviewRows = reviews.map((review) => ({
    id: review.id,
    rating: review.rating,
    title: review.title,
    body: review.body,
    status: review.status,
    verified: review.verified,
    createdAt: review.createdAt,
    userName: review.user.name,
    mine: Boolean(user && review.userId === user.id),
  }));
  const approvedReviews = reviewRows.filter((review) => review.status === "APPROVED");
  const ratingValue = approvedReviews.length
    ? Math.round((approvedReviews.reduce((sum, review) => sum + review.rating, 0) / approvedReviews.length) * 10) / 10
    : product.rating;
  const ratingCount = approvedReviews.length || product.reviewCount;

  const category = categoryOf(locale, product.category);
  const catalogue = await listProducts(locale);
  const paired = product.pairsWith
    .map((pairSlug) => catalogue.find((item) => item.slug === pairSlug))
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 3);

  const distribution = [0.78, 0.15, 0.04, 0.02, 0.01].map((weight) =>
    Math.max(Math.round(product.reviewCount * weight), 0),
  );
  const maxBucket = Math.max(...distribution);

  return (
    <div className="pb-24 lg:pb-0">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.blurb,
            image: product.images,
            brand: { "@type": "Brand", name: "Lara" },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue,
              reviewCount: ratingCount,
            },
            offers: {
              "@type": "Offer",
              price: product.price * 10,
              priceCurrency: "IRR",
              availability:
                product.stock > 0
                  ? "https://schema.org/InStock"
                  : "https://schema.org/OutOfStock",
              areaServed: "IR",
              seller: { "@type": "Organization", name: "Lara" },
            },
          }),
        }}
      />

      <nav aria-label="Breadcrumb" className="border-b border-line-soft">
        <div className="shell flex flex-wrap items-center gap-2 py-4 text-[11px] text-dim">
          <Link href={href(locale, "/")} className="transition-colors hover:text-chalk">
            {chrome.pdp.home}
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={href(locale, `/collections/${product.category}`)}
            className="transition-colors hover:text-chalk"
          >
            {category?.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-mist">{product.name}</span>
        </div>
      </nav>

      <section className="shell grid gap-10 py-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16 lg:py-14">
        <ProductGallery images={product.images} name={product.name} />
        <div className="lg:sticky lg:top-[104px] lg:self-start">
          <ProductPurchase product={product} />
        </div>
      </section>

      {/* Details */}
      <section className="border-t border-line-soft">
        <div className="shell grid gap-10 py-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="eyebrow">{chrome.pdp.details}</p>
            <h2 className="mt-4 font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.2]">
              {chrome.pdp.whyTitle}
            </h2>
            <div className="mt-6 space-y-4">
              {product.description.map((paragraph) => (
                <p key={paragraph.slice(0, 24)} className="text-[13.5px] leading-[2] text-mist">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-4 border-t border-line-soft pt-6">
              <SensorSweep className="h-16 w-16 shrink-0 text-mist/70" />
              <div>
                <p className="text-[11px] text-chalk">
                  {locale === "fa" ? "دقت اندازه‌گیری‌شده" : "Measured accuracy"}
                </p>
                <p className="mt-1 text-[11px] leading-relaxed text-dim">
                  {locale === "fa"
                    ? "ردیابی، تأخیر و پایداری در آزمایشگاه تهران سنجیده شده است."
                    : "Tracking, latency and stability measured in our Tehran lab."}
                </p>
              </div>
            </div>
          </div>

          <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
            {product.specs.map((group) => (
              <div key={group.group}>
                <h3 className="text-[11px] tracking-[0.1em] text-dim uppercase">{group.group}</h3>
                <dl className="mt-3 divide-y divide-line-soft border-t border-line-soft">
                  {group.rows.map(([label, value]) => (
                    <div
                      key={label}
                      className="flex items-baseline justify-between gap-4 py-2.5 transition-colors duration-300 hover:bg-surface/40"
                    >
                      <dt className="text-[12px] text-dim">{label}</dt>
                      <dd className="text-end text-[12px] text-mist">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* In the box + delivery + returns */}
      <section className="border-t border-line-soft bg-ink-soft">
        <div className="shell grid gap-10 py-14 md:grid-cols-3">
          <div>
            <p className="eyebrow">{chrome.pdp.inBox}</p>
            <ul className="mt-4 space-y-2.5">
              {product.inTheBox.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-[12.5px] text-mist">
                  <span className="mt-[7px] h-1 w-1 shrink-0 rounded-full bg-dim" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="eyebrow">{chrome.pdp.shippingTitle}</p>
            <p className="mt-4 text-[12.5px] leading-[2] text-mist">{chrome.pdp.shippingBody}</p>
          </div>

          <div>
            <p className="eyebrow">{chrome.pdp.returnsTitle}</p>
            <p className="mt-4 text-[12.5px] leading-[2] text-mist">{chrome.pdp.returnsBody}</p>
            <div className="mt-4 flex flex-wrap gap-3 text-[10px] text-dim">
              <span className="inline-flex items-center gap-1.5">
                <Shield className="h-3.5 w-3.5 text-signal" />
                {chrome.trust.authentic}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Card className="h-3.5 w-3.5 text-signal" />
                {chrome.trust.secure}
              </span>
            </div>
          </div>
        </div>
      </section>

      <ProductReviews
        product={product}
        locale={locale}
        chrome={chrome}
        copy={accountCopy[locale].reviews}
        reviews={reviewRows}
        signedIn={Boolean(user)}
        alreadyReviewed={Boolean(user && reviews.some((review) => review.userId === user.id))}
      />

      {/* Pairs with */}
      {paired.length > 0 && (
        <section className="border-t border-line-soft">
          <div className="shell py-16">
            <div className="flex items-end justify-between gap-6">
              <div>
                <p className="eyebrow">{chrome.pdp.pairsEyebrow}</p>
                <h2 className="mt-4 font-display text-[clamp(1.5rem,2.8vw,2rem)]">
                  {chrome.pdp.pairsTitle}
                </h2>
              </div>
              <Link
                href={href(locale, "/collections/all")}
                className="link-quiet hidden text-[12px] sm:block"
              >
                {chrome.pdp.allProducts}
              </Link>
            </div>
            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {paired.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-line-soft">
        <div className="shell flex flex-col items-start justify-between gap-6 py-12 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <LatencyRing className="h-10 w-10 text-mist" />
            <p className="text-[13px] text-mist">
              {product.name} — {formatPrice(product.price, locale)}. {chrome.pdp.shipsFrom}.
            </p>
          </div>
          <Link href={href(locale, `/collections/${product.category}`)} className="btn btn-ghost">
            {chrome.pdp.more} {category?.name}
            <ArrowRight className="h-4 w-4 rtl-flip" />
          </Link>
        </div>
      </section>
    </div>
  );
}
