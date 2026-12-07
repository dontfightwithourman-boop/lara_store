"use client";

import Link from "next/link";
import { useState } from "react";
import { lineId, useCart } from "@/components/cart-provider";
import { useShop } from "@/components/shop-provider";
import { ArrowRight, Check, Shield } from "@/components/icons";
import type { AccountCopy } from "@/lib/account-copy";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

type Payment = "gateway" | "snappay" | "cod";
type Shipping = "pishtaz" | "tipax" | "courier";

interface PlacedOrder {
  number: string;
  status: string;
  total: number;
  items: { name: string; qty: number; unitPrice: number; variant: string | null }[];
}

export function CheckoutForm({
  locale,
  copy,
  statuses,
  prefill,
}: {
  locale: Locale;
  copy: AccountCopy["checkout"];
  statuses: AccountCopy["account"]["statuses"];
  prefill: { name: string; phone: string; email: string } | null;
}) {
  const { path, chrome, settings } = useShop();
  const { lines, subtotal, shipping, total, hydrated, clear } = useCart();

  const [form, setForm] = useState({
    name: prefill?.name ?? "",
    phone: prefill?.phone ?? "",
    email: prefill?.email ?? "",
    city: "",
    address: "",
    postalCode: "",
    note: "",
  });
  const [payment, setPayment] = useState<Payment>("gateway");
  const [shippingMethod, setShippingMethod] = useState<Shipping>("pishtaz");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [placed, setPlaced] = useState<PlacedOrder | null>(null);

  const set = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((current) => ({ ...current, [key]: event.target.value }));

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setPending(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          items: lines.map((line) => ({
            slug: line.slug,
            variant: line.variant,
            qty: line.qty,
          })),
          customer: {
            name: form.name,
            phone: form.phone,
            email: form.email,
            city: form.city,
            address: form.address,
            postalCode: form.postalCode,
            note: form.note,
          },
          paymentMethod: payment,
          shippingMethod,
          locale,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as {
        order?: PlacedOrder;
        error?: string;
      };

      if (!response.ok || !data.order) {
        const code = data.error ?? "generic";
        setError(copy.errors[code as keyof typeof copy.errors] ?? copy.errors.generic);
        return;
      }

      setPlaced(data.order);
      clear();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError(copy.errors.network);
    } finally {
      setPending(false);
    }
  }

  if (placed) {
    return (
      <div className="shell py-12 md:py-20">
        <div className="mx-auto max-w-[620px] border border-line bg-ink-soft p-8 md:p-12">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-signal/40 text-signal">
            <Check className="h-5 w-5" />
          </span>
          <p className="eyebrow mt-6">{copy.successEyebrow}</p>
          <h1 className="mt-3 font-display text-[26px] leading-tight">{copy.successTitle}</h1>
          <p className="mt-3 text-[13px] leading-[1.95] text-mist">{copy.successBody}</p>

          <dl className="mt-8 space-y-2 border-t border-line-soft pt-5 text-[12.5px]">
            <div className="flex justify-between gap-4">
              <dt className="text-dim">{copy.orderNumber}</dt>
              <dd dir="ltr" className="text-chalk tabular-nums">
                {placed.number}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-dim">{copy.orderStatus}</dt>
              <dd className="text-mist">{statuses[placed.status as keyof typeof statuses] ?? placed.status}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-dim">{copy.orderTotal}</dt>
              <dd className="text-chalk tabular-nums">{formatPrice(placed.total, locale)}</dd>
            </div>
          </dl>

          <ul className="mt-4 space-y-1.5 border-t border-line-soft pt-4">
            {placed.items.map((item, index) => (
              <li key={`${item.name}-${index}`} className="flex justify-between gap-4 text-[11.5px] text-dim">
                <span>
                  {toLocaleDigits(item.qty, locale)} × {item.name}
                  {item.variant ? ` · ${item.variant}` : ""}
                </span>
                <span className="shrink-0 tabular-nums">{formatPrice(item.unitPrice * item.qty, locale)}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={path(prefill ? "/account" : "/collections/all")} className="btn btn-primary">
              {prefill ? copy.viewOrders : copy.continueShopping}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </Link>
            <Link href={path("/")} className="btn btn-ghost">
              {chrome.nav.shop}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!hydrated) {
    return (
      <div className="shell py-16">
        <div className="h-3 w-24 animate-pulse bg-surface-2" />
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_0.8fr]">
          <div className="h-[420px] animate-pulse border border-line-soft bg-surface/40" />
          <div className="h-[260px] animate-pulse border border-line-soft bg-surface/40" />
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="shell py-16 md:py-24">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="mt-4 max-w-[520px] font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">
          {copy.emptyTitle}
        </h1>
        <p className="mt-3 max-w-[440px] text-[13px] leading-[1.9] text-mist">{copy.emptyBody}</p>
        <Link href={path("/cart")} className="btn btn-primary mt-6">
          {copy.backToCart}
          <ArrowRight className="h-4 w-4 rtl-flip" />
        </Link>
      </div>
    );
  }

  const remaining = Math.max(settings.freeShippingThreshold - subtotal, 0);

  return (
    <div className="shell py-10 md:py-14">
      <div className="border-b border-line pb-6">
        <p className="eyebrow">{copy.eyebrow}</p>
        <h1 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">{copy.title}</h1>
        <p className="mt-3 max-w-[560px] text-[13px] leading-[1.9] text-mist">{copy.lead}</p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.35fr_0.85fr] lg:gap-12">
        <form id="checkout" onSubmit={submit} className="space-y-8">
          <fieldset>
            <legend className="font-display text-[15px]">{copy.contact}</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow">{copy.name}</span>
                <input required value={form.name} onChange={set("name")} className="field mt-2" maxLength={80} autoComplete="name" />
              </label>
              <label className="block">
                <span className="eyebrow">{copy.phone}</span>
                <input
                  required
                  dir="ltr"
                  inputMode="tel"
                  value={form.phone}
                  onChange={set("phone")}
                  className="field mt-2 tabular-nums"
                  placeholder="09121234567"
                  autoComplete="tel"
                  maxLength={15}
                />
                <span className="mt-1.5 block text-[10px] text-dim">{copy.phoneHint}</span>
              </label>
              <label className="block sm:col-span-2">
                <span className="eyebrow">{copy.email}</span>
                <input
                  type="email"
                  dir="ltr"
                  value={form.email}
                  onChange={set("email")}
                  className="field mt-2"
                  autoComplete="email"
                  maxLength={160}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="border-t border-line-soft pt-7">
            <legend className="font-display text-[15px]">{copy.delivery}</legend>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="eyebrow">{copy.city}</span>
                <input
                  required
                  value={form.city}
                  onChange={set("city")}
                  className="field mt-2"
                  placeholder={copy.cityPlaceholder}
                  autoComplete="address-level2"
                  maxLength={60}
                />
              </label>
              <label className="block">
                <span className="eyebrow">{copy.postal}</span>
                <input
                  dir="ltr"
                  inputMode="numeric"
                  value={form.postalCode}
                  onChange={set("postalCode")}
                  className="field mt-2 tabular-nums"
                  maxLength={10}
                  autoComplete="postal-code"
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="eyebrow">{copy.address}</span>
                <textarea
                  required
                  rows={3}
                  value={form.address}
                  onChange={set("address")}
                  className="field mt-2 resize-none"
                  placeholder={copy.addressPlaceholder}
                  autoComplete="street-address"
                  maxLength={400}
                />
              </label>
              <label className="block sm:col-span-2">
                <span className="eyebrow">{copy.note}</span>
                <textarea
                  rows={2}
                  value={form.note}
                  onChange={set("note")}
                  className="field mt-2 resize-none"
                  placeholder={copy.notePlaceholder}
                  maxLength={500}
                />
              </label>
            </div>
          </fieldset>

          <fieldset className="border-t border-line-soft pt-7">
            <legend className="font-display text-[15px]">{copy.payment}</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["gateway", copy.payGateway, copy.payGatewayNote],
                  ["snappay", copy.paySnappay, copy.paySnappayNote],
                  ["cod", copy.payCod, copy.payCodNote],
                ] as const
              ).map(([value, label, note]) => (
                <label
                  key={value}
                  className={`cursor-pointer border p-3.5 transition-colors ${
                    payment === value ? "border-chalk bg-surface" : "border-line hover:border-mist/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment"
                    value={value}
                    checked={payment === value}
                    onChange={() => setPayment(value)}
                    className="sr-only"
                  />
                  <span className="block text-[12.5px] text-chalk">{label}</span>
                  <span className="mt-1 block text-[10.5px] leading-relaxed text-dim">{note}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="border-t border-line-soft pt-7">
            <legend className="font-display text-[15px]">{copy.shippingMethod}</legend>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {(
                [
                  ["pishtaz", copy.shipPishtaz, copy.shipPishtazNote],
                  ["tipax", copy.shipTipax, copy.shipTipaxNote],
                  ["courier", copy.shipCourier, copy.shipCourierNote],
                ] as const
              ).map(([value, label, note]) => (
                <label
                  key={value}
                  className={`cursor-pointer border p-3.5 transition-colors ${
                    shippingMethod === value ? "border-chalk bg-surface" : "border-line hover:border-mist/40"
                  }`}
                >
                  <input
                    type="radio"
                    name="shipping"
                    value={value}
                    checked={shippingMethod === value}
                    onChange={() => setShippingMethod(value)}
                    className="sr-only"
                  />
                  <span className="block text-[12.5px] text-chalk">{label}</span>
                  <span className="mt-1 block text-[10.5px] leading-relaxed text-dim">{note}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {error && (
            <p
              role="alert"
              className="border border-signal/40 bg-signal-soft px-3 py-2 text-[12px] leading-relaxed text-signal"
            >
              {error}
            </p>
          )}

          <p className="text-[11px] leading-relaxed text-dim">{copy.paymentNote}</p>

          <div className="lg:hidden">
            <button type="submit" disabled={pending} className="btn btn-primary w-full disabled:opacity-60">
              {pending ? copy.submitting : `${copy.submit} · ${formatPrice(total, locale)}`}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </button>
          </div>
        </form>

        <aside className="lg:sticky lg:top-[112px] lg:self-start">
          <div className="border border-line bg-ink-soft p-6">
            <h2 className="font-display text-[15px]">{chrome.cartPage.summary}</h2>
            <ul className="mt-4 space-y-2 border-t border-line-soft pt-4">
              {lines.map((line) => (
                <li key={lineId(line)} className="flex justify-between gap-3 text-[12px]">
                  <span dir="auto" className="text-mist">
                    {toLocaleDigits(line.qty, locale)} × {line.name}
                    {line.variant ? ` · ${line.variant}` : ""}
                  </span>
                  <span className="shrink-0 text-dim tabular-nums">
                    {formatPrice(line.price * line.qty, locale)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-4 space-y-2 border-t border-line-soft pt-4 text-[12.5px]">
              <div className="flex justify-between text-mist">
                <span>{chrome.cart.subtotal}</span>
                <span className="tabular-nums">{formatPrice(subtotal, locale)}</span>
              </div>
              <div className="flex justify-between text-mist">
                <span>{chrome.cart.shipping}</span>
                <span className="tabular-nums">
                  {shipping === 0 ? chrome.cart.free : formatPrice(shipping, locale)}
                </span>
              </div>
              {remaining > 0 && (
                <p className="text-[10.5px] leading-relaxed text-dim">
                  {formatPrice(remaining, locale)} {chrome.cart.freeShipLeft}
                </p>
              )}
              <div className="flex justify-between border-t border-line-soft pt-3 text-[14px] text-chalk">
                <span>{chrome.cart.total}</span>
                <span className="tabular-nums">{formatPrice(total, locale)}</span>
              </div>
            </div>

            <button type="submit" form="checkout" disabled={pending} className="btn btn-primary mt-5 hidden w-full lg:flex disabled:opacity-60">
              {pending ? copy.submitting : copy.submit}
              <ArrowRight className="h-4 w-4 rtl-flip" />
            </button>

            <p className="mt-3 flex items-start gap-2 text-[10px] leading-relaxed text-dim">
              <Shield className="mt-0.5 h-3.5 w-3.5 shrink-0 text-signal" />
              {copy.secureNote}
            </p>

            {!prefill && (
              <p className="mt-4 border-t border-line-soft pt-4 text-[11px] leading-relaxed text-dim">
                {copy.guestNote}{" "}
                <Link href={path("/login")} className="text-mist underline decoration-line underline-offset-4 hover:text-chalk">
                  {copy.guestLink}
                </Link>{" "}
                {copy.guestTail}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
