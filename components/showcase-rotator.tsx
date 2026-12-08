"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "@/components/icons";

export interface ShowcaseItem {
  slug: string;
  name: string;
  blurb: string;
  image: string;
  tag: string;
  price: string;
  compareAt?: string;
  save?: string;
  href: string;
}

/**
 * The bundle block used to show one fixed product. It now walks through the
 * selected products on its own, pauses while the visitor is reading (hover or
 * keyboard focus) and can be moved by swiping or with the small index bars.
 */
export function ShowcaseRotator({
  items,
  labels,
}: {
  items: ShowcaseItem[];
  labels: { cta: string; all: string; allHref: string; save: string };
}) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const count = items.length;

  useEffect(() => {
    if (count < 2 || paused) return;
    const id = window.setInterval(() => {
      setIndex((current) => (current + 1) % count);
    }, 6500);
    return () => window.clearInterval(id);
  }, [count, paused]);

  useEffect(() => {
    const onVisibility = () => setPaused(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const item = items[index];
  if (!item) return null;

  const step = (delta: number) => {
    setIndex((current) => (current + delta + count) % count);
  };

  return (
    <section className="shell">
      <div
        className="rgb-frame relative grid overflow-hidden bg-ink-soft lg:grid-cols-[1fr_0.9fr]"
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onPointerDown={(event) => {
          startX.current = event.clientX;
        }}
        onPointerUp={(event) => {
          if (startX.current === null) return;
          const distance = event.clientX - startX.current;
          startX.current = null;
          if (Math.abs(distance) > 45) step(distance < 0 ? 1 : -1);
        }}
        onPointerCancel={() => {
          startX.current = null;
        }}
      >
        <div className="relative z-10 bg-ink-soft p-8 md:p-12">
          <div key={item.slug} className="showcase-in">
            <p className="eyebrow">{item.tag}</p>
            <h2 className="mt-4 font-display text-[clamp(1.7rem,3.2vw,2.4rem)] leading-[1.15]">
              {item.name}
            </h2>
            <p className="mt-4 max-w-[420px] text-[13px] leading-[1.95] text-mist">{item.blurb}</p>
            <div className="mt-6 flex flex-wrap items-baseline gap-3">
              <span className="font-display text-[22px] tabular-nums">{item.price}</span>
              {item.compareAt && (
                <>
                  <span className="text-[12px] text-dim line-through tabular-nums">{item.compareAt}</span>
                  {item.save && (
                    <span className="text-[11px] text-signal">
                      {labels.save} {item.save}
                    </span>
                  )}
                </>
              )}
            </div>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={item.href} className="btn btn-primary">
                {labels.cta}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
              <Link href={labels.allHref} className="btn btn-ghost">
                {labels.all}
              </Link>
            </div>
          </div>

          {count > 1 && (
            <div className="mt-8 flex items-center gap-2">
              {items.map((entry, entryIndex) => {
                const current = entryIndex === index;
                return (
                  <button
                    key={entry.slug}
                    type="button"
                    onClick={() => setIndex(entryIndex)}
                    aria-label={entry.name}
                    aria-current={current ? "true" : undefined}
                    className={`relative h-[3px] overflow-hidden rounded-full bg-line transition-all duration-300 ${
                      current ? "w-14" : "w-5 hover:bg-dim"
                    }`}
                  >
                    {current && (
                      <span
                        key={entry.slug}
                        className="dot-fill absolute inset-y-0 start-0 bg-signal"
                        style={{ animationPlayState: paused ? "paused" : "running" }}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* No sweeping light band here: its clipped edge used to read as a
            vertical line against the copy panel. The picture keeps its own
            slow push-in instead. */}
        <div className="relative min-h-[260px] select-none overflow-hidden bg-ink-soft">
          <div key={item.slug} className="showcase-img absolute inset-0">
            <Image
              src={item.image}
              alt={item.name}
              fill
              sizes="(min-width: 1024px) 40vw, 100vw"
              draggable={false}
              className="object-cover"
            />
          </div>
          <div className="absolute inset-0 bg-gradient-to-r from-ink-soft via-transparent to-transparent rtl:bg-gradient-to-l" />
        </div>
      </div>
    </section>
  );
}
