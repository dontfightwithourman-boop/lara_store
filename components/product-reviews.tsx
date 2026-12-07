import { Rating } from "@/components/product-card";
import { ReviewForm } from "@/components/review-form";
import { Sparkle } from "@/components/icons";
import { Waveform } from "@/components/motion";
import type { Chrome } from "@/lib/chrome";
import type { AccountCopy } from "@/lib/account-copy";
import { formatDecimal, formatNumber, toLocaleDigits } from "@/lib/catalog";
import type { Locale, Product } from "@/lib/types";

export interface ReviewRow {
  id: string;
  rating: number;
  title: string;
  body: string;
  status: string;
  verified: boolean;
  createdAt: Date;
  userName: string;
  mine: boolean;
}

function authorName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1]?.slice(0, 1) ?? ""}.`;
}

function shortDate(value: Date, locale: Locale) {
  try {
    return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
      dateStyle: "medium",
    }).format(value);
  } catch {
    return value.toISOString().slice(0, 10);
  }
}

export function ProductReviews({
  product,
  locale,
  chrome,
  copy,
  reviews,
  signedIn,
  alreadyReviewed,
}: {
  product: Product;
  locale: Locale;
  chrome: Chrome;
  copy: AccountCopy["reviews"];
  reviews: ReviewRow[];
  signedIn: boolean;
  alreadyReviewed: boolean;
}) {
  const approved = reviews.filter((review) => review.status === "APPROVED");
  const minePending = reviews.filter((review) => review.mine && review.status !== "APPROVED");

  const hasLive = approved.length > 0;
  const average = hasLive
    ? Math.round((approved.reduce((sum, review) => sum + review.rating, 0) / approved.length) * 10) / 10
    : product.rating;
  const count = hasLive ? approved.length : product.reviewCount;

  const buckets = [5, 4, 3, 2, 1].map((stars) => ({
    stars,
    count: hasLive
      ? approved.filter((review) => review.rating === stars).length
      : Math.max(Math.round(product.reviewCount * [0.78, 0.15, 0.04, 0.02, 0.01][5 - stars]), 0),
  }));
  const maxBucket = Math.max(...buckets.map((bucket) => bucket.count), 1);

  return (
    <section id="reviews" className="shell scroll-mt-28 py-16 md:py-20">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h2 className="mt-4 font-display text-[clamp(1.6rem,3vw,2.2rem)] leading-[1.2]">{copy.title}</h2>
        </div>
        <div className="flex items-center gap-4">
          <span className="font-display text-[34px] leading-none tabular-nums">
            {formatDecimal(average, locale)}
          </span>
          <div>
            <Rating value={average} />
            <p className="mt-1 text-[11px] text-dim">
              {formatNumber(count, locale)} {copy.review}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[300px_1fr] lg:gap-16">
        <div>
          {buckets.map((bucket) => (
            <div key={bucket.stars} className="flex items-center gap-3 py-1.5">
              <span className="w-6 text-[11px] text-dim tabular-nums">
                {toLocaleDigits(bucket.stars, locale)}★
              </span>
              <span className="h-[3px] flex-1 bg-line">
                <span
                  className="block h-full bg-mist"
                  style={{ width: `${(bucket.count / maxBucket) * 100}%` }}
                />
              </span>
              <span className="w-8 text-end text-[11px] text-dim tabular-nums">
                {toLocaleDigits(bucket.count, locale)}
              </span>
            </div>
          ))}
          <p className="mt-5 border-t border-line-soft pt-4 text-[11px] leading-relaxed text-dim">
            {copy.note}
          </p>
          <Waveform className="mt-6 h-10 w-full text-mist/60" bars={16} />
        </div>

        <div>
          <div className="space-y-6">
            {approved.length === 0 && minePending.length === 0 && (
              <p className="border border-line-soft bg-ink-soft p-5 text-[12px] text-mist">{copy.empty}</p>
            )}

            {approved.map((review) => (
              <article key={review.id} className="border-b border-line-soft pb-6 last:border-0">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Rating value={review.rating} />
                  {review.verified ? (
                    <span className="inline-flex items-center gap-1.5 text-[10px] text-dim">
                      <Sparkle className="h-3 w-3 text-signal" />
                      {copy.verified}
                    </span>
                  ) : (
                    <span className="text-[10px] text-dim">{shortDate(review.createdAt, locale)}</span>
                  )}
                </div>
                <h3 className="mt-3 text-[14px] text-chalk">{review.title}</h3>
                <p className="mt-2 text-[13px] leading-[2] text-mist">{review.body}</p>
                <p className="mt-3 text-[11px] text-dim">
                  {authorName(review.userName)}
                  {review.verified ? ` · ${copy.verified}` : ""}
                </p>
              </article>
            ))}

            {minePending.map((review) => (
              <article key={review.id} className="border border-dashed border-line bg-ink-soft/60 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <Rating value={review.rating} />
                  <span className="border border-line px-2 py-0.5 text-[9px] text-dim">{copy.myPending}</span>
                </div>
                <h3 className="mt-3 text-[13px] text-chalk">{review.title}</h3>
                <p className="mt-2 text-[12px] leading-[1.9] text-mist">{review.body}</p>
              </article>
            ))}
          </div>

          <div className="mt-8">
            <ReviewForm
              slug={product.slug}
              copy={copy}
              signedIn={signedIn}
              alreadyReviewed={alreadyReviewed}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
