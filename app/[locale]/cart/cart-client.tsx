"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo } from "react";
import { lineId, useCart } from "@/components/cart-provider";
import { useShop } from "@/components/shop-provider";
import { ArrowRight, Check, Minus, Plus, Shield, Truck } from "@/components/icons";
import { Rating } from "@/components/product-card";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";

export function CartClient() {
  const { chrome, locale, path, products, settings } = useShop();
  const { lines, subtotal, shipping, total, count, setQty, removeLine, addLine, clear, hydrated } =
    useCart();
  const recommendations = useMemo(() => {
    const inBag = new Set(lines.map((line) => line.slug));
    const anchor = lines[0]
      ? products.find((product) => product.slug === lines[0].slug)
      : undefined;
    const preferred = (anchor?.pairsWith ?? [])
      .map((slug) => products.find((product) => product.slug === slug))
      .filter((product): product is NonNullable<typeof product> => Boolean(product))
      .filter((product) => !inBag.has(product.slug));

    const fallback = products.filter((product) => !inBag.has(product.slug));
    const combined = [...preferred, ...fallback];
    return combined
      .filter((product, index, list) => list.findIndex((item) => item.slug === product.slug) === index)
      .slice(0, 3);
  }, [lines, products]);

  const remaining = Math.max(settings.freeShippingThreshold - subtotal, 0);

  if (!hydrated) {
    return (
      <div className="shell py-16 md:py-24">
        <p className="eyebrow">{chrome.cartPage.eyebrow}</p>
        <div className="mt-6 h-3 w-24 animate-pulse bg-surface-2" />
        <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_0.85fr]">
          <div className="h-[240px] animate-pulse border border-line-soft bg-surface/40" />
          <div className="h-[240px] animate-pulse border border-line-soft bg-surface/40" />
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="shell py-16 md:py-24">
        <p className="eyebrow">{chrome.cartPage.eyebrow}</p>
        <h1 className="mt-4 max-w-[520px] font-display text-[clamp(2rem,4.4vw,3rem)] leading-[1.15]">
          {chrome.cartPage.emptyTitle}
        </h1>
        <p className="mt-4 max-w-[460px] text-[14px] leading-[1.95] text-mist">
          {chrome.cartPage.emptyBody}
        </p>
        <div className="mt-10 grid gap-4 sm:grid-cols-3">
          {products
            .slice(0, 3)
            .map((product) => (
              <div key={product.slug} className="border border-line-soft bg-ink-soft">
                <Link href={path(`/product/${product.slug}`)} className="block">
                  <div className="relative aspect-[4/3] overflow-hidden bg-surface">
                    <Image
                      src={product.images[0]}
                      alt={product.name}
                      fill
                      sizes="(min-width: 640px) 33vw, 100vw"
                      className="object-cover"
                    />
                  </div>
                  <div className="p-4">
                    <p className="text-[10px] text-dim">{product.kind}</p>
                    <p className="mt-1.5 text-[14px] text-chalk">{product.name}</p>
                    <p className="mt-1 text-[12px] text-mist tabular-nums">
                      {formatPrice(product.price, locale)}
                    </p>
                  </div>
                </Link>
                <div className="px-4 pb-4">
                  <button
                    type="button"
                    onClick={() =>
                      addLine({
                        slug: product.slug,
                        name: product.name,
                        price: product.price,
                        image: product.images[0],
                        variant: product.variants?.[0],
                        stock: product.stock,
                      })
                    }
                    className="w-full border border-line py-2 text-[11px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
                  >
                    {chrome.card.add}
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    );
  }

  return (
    <div className="shell py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">{chrome.cartPage.eyebrow}</p>
          <h1 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">
            {toLocaleDigits(count, locale)}{" "}
            {count === 1 ? chrome.cartPage.countTitle : chrome.cartPage.countTitlePlural}
          </h1>
        </div>
        <button
          type="button"
          onClick={clear}
          className="text-[11px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
        >
          {chrome.cartPage.clear}
        </button>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_0.85fr] lg:gap-14">
        <div>
          <div className="border-t border-line">
            {lines.map((line) => {
              const id = lineId(line);
              const product = products.find((item) => item.slug === line.slug);
              const name = product?.name ?? line.name;
              const image = product?.images[0] ?? line.image;
              return (
                <div key={id} className="flex gap-4 border-b border-line-soft py-5 sm:gap-6">
                  <Link
                    href={path(`/product/${line.slug}`)}
                    className="relative h-[118px] w-[96px] shrink-0 overflow-hidden bg-surface"
                  >
                    <Image src={image} alt={name} fill sizes="96px" className="object-cover" />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                      <div>
                        <Link
                          href={path(`/product/${line.slug}`)}
                          dir="auto"
                          className="block font-display text-[15px] text-chalk hover:underline"
                        >
                          {name}
                        </Link>
                        <p className="mt-1 text-[11px] text-dim">
                          {line.variant ?? chrome.cartPage.standard}
                        </p>
                        <p className="mt-2 text-[11px] text-dim">
                          {chrome.cartPage.ships} · {chrome.cartPage.returns}
                        </p>
                      </div>
                      <p className="shrink-0 text-[13px] text-chalk tabular-nums">
                        {formatPrice(line.price * line.qty, locale)}
                      </p>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="flex items-center border border-line">
                        <button
                          type="button"
                          onClick={() => setQty(id, line.qty - 1)}
                          className="flex h-8 w-8 items-center justify-center text-mist transition-colors hover:text-chalk"
                          aria-label="-"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-[12px] tabular-nums">
                          {toLocaleDigits(line.qty, locale)}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(id, line.qty + 1)}
                          className="flex h-8 w-8 items-center justify-center text-mist transition-colors hover:text-chalk"
                          aria-label="+"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeLine(id)}
                        className="text-[10px] text-dim transition-colors hover:text-chalk"
                      >
                        {chrome.cart.remove}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-10">
            <p className="eyebrow">{chrome.cartPage.complete}</p>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              {recommendations.map((product) => (
                <div key={product.slug} className="spotlight lift border border-line-soft p-4">
                  <Link href={path(`/product/${product.slug}`)} className="block">
                    <div className="zoomable relative aspect-[4/3] overflow-hidden bg-surface">
                      <Image
                        src={product.images[0]}
                        alt={product.name}
                        fill
                        sizes="(min-width: 640px) 20vw, 100vw"
                        className="object-cover"
                      />
                    </div>
                    <p className="mt-3 text-[13px] text-chalk">{product.name}</p>
                    <p className="text-[11px] text-dim">{product.kind}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <span className="text-[12px] text-mist tabular-nums">
                        {formatPrice(product.price, locale)}
                      </span>
                      <Rating value={product.rating} />
                    </div>
                  </Link>
                  <button
                    type="button"
                    onClick={() =>
                      addLine({
                        slug: product.slug,
                        name: product.name,
                        price: product.price,
                        image: product.images[0],
                        variant: product.variants?.[0],
                        stock: product.stock,
                      })
                    }
                    className="mt-3 w-full border border-line py-2 text-[11px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
                  >
                    {chrome.card.add}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="lg:sticky lg:top-[104px] lg:self-start">
          <div className="border border-line bg-ink-soft p-6">
            <h2 className="font-display text-[15px]">{chrome.cartPage.summary}</h2>

            <div className="mt-5 space-y-3 text-[12.5px]">
              <div className="flex justify-between text-mist">
                <span>{chrome.cart.subtotal}</span>
                <span className="tabular-nums">{formatPrice(subtotal, locale)}</span>
              </div>
              <div className="flex justify-between text-mist">
                <span>{chrome.cart.shipping}</span>
                <span className="tabular-nums">
                  {shipping === 0 ? chrome.cart.free : formatPrice(settings.shippingFee, locale)}
                </span>
              </div>
              <p className="flex items-start gap-2 pt-1 text-[11px] leading-relaxed text-dim">
                <Truck className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                {remaining > 0 ? (
                  <>
                    {formatPrice(remaining, locale)} {chrome.cartPage.addForFree}{" "}
                    {formatPrice(settings.shippingFee, locale)} {chrome.cartPage.shownBefore}
                  </>
                ) : (
                  chrome.cartPage.freeApplied
                )}
              </p>
              <div className="flex justify-between border-t border-line-soft pt-3 text-[14px] text-chalk">
                <span>{chrome.cart.total}</span>
                <span className="tabular-nums">{formatPrice(total, locale)}</span>
              </div>
              <p className="text-[10px] text-dim">{chrome.cartPage.vat}</p>
            </div>

            <Link href={path("/checkout")} className="btn btn-primary mt-6 w-full">
              {chrome.cart.checkout}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>

            <p className="mt-3 text-center text-[10px] leading-relaxed text-dim">
              {chrome.cartPage.demo}
            </p>

            <ul className="mt-6 space-y-2.5 border-t border-line-soft pt-5">
              {[chrome.promises.returns, chrome.pdp.warrantyShort, chrome.trust.authentic].map(
                (item) => (
                  <li key={item} className="flex items-center gap-2 text-[11px] text-mist">
                    <Check className="h-3.5 w-3.5 text-signal" />
                    {item}
                  </li>
                ),
              )}
              <li className="flex items-center gap-2 text-[11px] text-mist">
                <Shield className="h-3.5 w-3.5 text-signal" />
                {chrome.trust.secure}
              </li>
            </ul>
          </div>

          <p className="mt-4 text-[11px] leading-relaxed text-dim">
            {chrome.cartPage.questions}{" "}
            <Link
              href={path("/contact")}
              className="text-mist underline decoration-line underline-offset-4 hover:text-chalk"
            >
              {chrome.cartPage.ask}
            </Link>{" "}
            {chrome.cartPage.askTail}
          </p>
        </aside>
      </div>
    </div>
  );
}
