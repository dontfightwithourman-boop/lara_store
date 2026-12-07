"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useShop } from "@/components/shop-provider";
import { ArrowRight, Check, Star } from "@/components/icons";
import type { AccountCopy } from "@/lib/account-copy";

export function ReviewForm({
  slug,
  copy,
  signedIn,
  alreadyReviewed,
}: {
  slug: string;
  copy: AccountCopy["reviews"];
  signedIn: boolean;
  alreadyReviewed: boolean;
}) {
  const router = useRouter();
  const { path } = useShop();
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (!signedIn) {
    return (
      <div className="border border-line bg-ink-soft p-5">
        <h3 className="font-display text-[14px]">{copy.formTitle}</h3>
        <p className="mt-2 text-[12px] leading-[1.9] text-mist">{copy.formLeadGuest}</p>
        <Link
          href={`${path("/login")}?next=${encodeURIComponent(path(`/product/${slug}`))}`}
          className="btn btn-ghost mt-4"
        >
          {copy.signIn}
          <ArrowRight className="h-4 w-4 rtl-flip" />
        </Link>
      </div>
    );
  }

  if (alreadyReviewed) {
    return (
      <div className="border border-line bg-ink-soft p-5">
        <p className="flex items-center gap-2 text-[12px] text-mist">
          <Check className="h-4 w-4 text-signal" />
          {copy.alreadyReviewed}
        </p>
      </div>
    );
  }

  if (done) {
    return (
      <div className="border border-signal/30 bg-signal-soft p-5">
        <p className="flex items-start gap-2 text-[12px] leading-relaxed text-signal">
          <Check className="mt-0.5 h-4 w-4 shrink-0" />
          {copy.pendingNote}
        </p>
      </div>
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ slug, rating, title, body }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        const code = data.error ?? "generic";
        setError(copy.errors[code as keyof typeof copy.errors] ?? copy.errors.generic);
        return;
      }

      setDone(true);
      setTitle("");
      setBody("");
      router.refresh();
    } catch {
      setError(copy.errors.network);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="border border-line bg-ink-soft p-5">
      <h3 className="font-display text-[14px]">{copy.formTitle}</h3>
      <p className="mt-2 text-[12px] leading-[1.9] text-mist">{copy.formLead}</p>

      <div className="mt-4">
        <span className="eyebrow">{copy.rating}</span>
        <div className="mt-2 flex items-center gap-1" role="radiogroup" aria-label={copy.rating}>
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={rating === value}
              aria-label={copy.stars[value - 1]}
              onClick={() => setRating(value)}
              className="p-1 text-mist transition-colors hover:text-signal"
            >
              <Star
                className={`h-5 w-5 ${value <= rating ? "text-signal" : "text-line"}`}
                fill={value <= rating ? "currentColor" : "none"}
              />
            </button>
          ))}
        </div>
      </div>

      <label className="mt-4 block">
        <span className="eyebrow">{copy.titleField}</span>
        <input
          required
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={copy.titlePlaceholder}
          className="field mt-2"
          maxLength={80}
        />
      </label>

      <label className="mt-4 block">
        <span className="eyebrow">{copy.bodyField}</span>
        <textarea
          required
          rows={4}
          value={body}
          onChange={(event) => setBody(event.target.value)}
          placeholder={copy.bodyPlaceholder}
          className="field mt-2 resize-none"
          minLength={20}
          maxLength={1500}
        />
      </label>

      {error && (
        <p role="alert" className="mt-3 border border-signal/40 bg-signal-soft px-3 py-2 text-[11.5px] leading-relaxed text-signal">
          {error}
        </p>
      )}

      <button type="submit" disabled={pending} className="btn btn-primary mt-4 w-full disabled:opacity-60">
        {pending ? copy.submitting : copy.submit}
        <ArrowRight className="h-4 w-4 rtl-flip" />
      </button>
    </form>
  );
}
