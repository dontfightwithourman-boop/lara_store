"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Check, SignOut, Truck } from "@/components/icons";
import { useSession, type SessionUser } from "@/components/session-provider";
import { useShop } from "@/components/shop-provider";
import type { AccountCopy } from "@/lib/account-copy";
import { formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { Locale } from "@/lib/types";

interface OrderItem {
  slug: string;
  name: string;
  variant: string | null;
  unitPrice: number;
  qty: number;
}

interface Order {
  id: string;
  number: string;
  status: keyof AccountCopy["account"]["statuses"];
  total: number;
  subtotal: number;
  shipping: number;
  createdAt: string;
  paymentMethod: keyof AccountCopy["account"]["payments"];
  shippingMethod: keyof AccountCopy["account"]["shippings"];
  city: string;
  address: string;
  postalCode: string | null;
  note: string | null;
  items: OrderItem[];
}

const statusStyles: Record<string, string> = {
  PENDING: "border-amber-500/40 text-amber-400",
  PAID: "border-signal/40 text-signal",
  PACKING: "border-line text-mist",
  SHIPPED: "border-line text-chalk",
  DELIVERED: "border-line-soft text-dim",
  CANCELLED: "border-line-soft text-dim line-through",
};

function formatDate(value: string, locale: Locale) {
  try {
    return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
      dateStyle: "medium",
    }).format(new Date(value));
  } catch {
    return value.slice(0, 10);
  }
}

export function AccountView({
  locale,
  copy,
  user,
}: {
  locale: Locale;
  copy: AccountCopy["account"];
  user: SessionUser;
}) {
  const router = useRouter();
  const { path } = useShop();
  const { logout, setUser } = useSession();
  const [orders, setOrders] = useState<Order[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [openOrder, setOpenOrder] = useState<string | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  // Keep the header in sync even if the page was reached directly after login.
  useEffect(() => {
    setUser(user);
  }, [user, setUser]);

  const load = useCallback(async () => {
    setFailed(false);
    try {
      const response = await fetch("/api/orders", { cache: "no-store" });
      if (!response.ok) throw new Error("failed");
      const data = (await response.json()) as { orders: Order[] };
      setOrders(data.orders);
    } catch {
      setFailed(true);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function signOut() {
    setSigningOut(true);
    await logout();
    router.push(path("/"));
    router.refresh();
  }

  return (
    <div className="shell py-10 md:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
        <div>
          <p className="eyebrow">{copy.eyebrow}</p>
          <h1 className="mt-3 font-display text-[clamp(1.8rem,4vw,2.6rem)] leading-tight">{copy.title}</h1>
          <p className="mt-3 max-w-[520px] text-[13px] leading-[1.9] text-mist">{copy.lead}</p>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[300px_1fr] lg:gap-12">
        <aside className="lg:sticky lg:top-[112px] lg:self-start">
          <div className="border border-line bg-ink-soft p-5">
            <p className="eyebrow">{copy.profile}</p>
            <p className="mt-3 font-display text-[18px] text-chalk">{user.name}</p>
            <p dir="ltr" className="mt-1 truncate text-[12px] text-mist">
              {user.email}
            </p>
            {user.phone && (
              <p dir="ltr" className="mt-1 text-[12px] text-mist tabular-nums">
                {user.phone}
              </p>
            )}

            <dl className="mt-5 space-y-2 border-t border-line-soft pt-4 text-[11.5px]">
              <div className="flex justify-between gap-3">
                <dt className="text-dim">{copy.memberSince}</dt>
                <dd className="text-mist">{formatDate(user.createdAt, locale)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-dim">{copy.roleUser}</dt>
                <dd className="text-mist">
                  {user.role === "ADMIN" ? copy.roleAdmin : copy.roleUser}
                </dd>
              </div>
            </dl>

            {user.role === "ADMIN" && (
              <Link href={path("/admin")} className="btn btn-ghost mt-5 w-full text-[12px]">
                {copy.adminPanel}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
            )}

            <button
              type="button"
              onClick={signOut}
              disabled={signingOut}
              className="mt-3 flex w-full items-center justify-center gap-2 border border-line px-4 py-2.5 text-[12px] text-mist transition-colors hover:border-mist/40 hover:text-chalk disabled:opacity-60"
            >
              <SignOut className="h-4 w-4 rtl-flip" />
              {signingOut ? copy.loggingOut : copy.logout}
            </button>
          </div>
        </aside>

        <section>
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-[16px]">{copy.orders}</h2>
            {orders && orders.length > 0 && (
              <span className="text-[11px] text-dim tabular-nums">{toLocaleDigits(orders.length, locale)}</span>
            )}
          </div>

          {failed && (
            <div className="mt-5 border border-line-soft p-6">
              <p className="text-[12.5px] text-mist">{copy.loadFailed}</p>
              <button type="button" onClick={() => void load()} className="btn btn-ghost mt-4">
                {copy.retry}
              </button>
            </div>
          )}

          {!failed && orders === null && (
            <div className="mt-5 space-y-3">
              {[0, 1].map((key) => (
                <div key={key} className="h-[92px] animate-pulse border border-line-soft bg-surface/40" />
              ))}
              <p className="text-[11px] text-dim">{copy.loading}</p>
            </div>
          )}

          {!failed && orders && orders.length === 0 && (
            <div className="mt-5 border border-line-soft bg-ink-soft p-8">
              <Truck className="h-6 w-6 text-dim" />
              <p className="mt-4 text-[14px] text-chalk">{copy.ordersEmpty}</p>
              <p className="mt-2 max-w-[400px] text-[12px] leading-[1.9] text-mist">{copy.ordersEmptyBody}</p>
              <Link href={path("/collections/all")} className="btn btn-primary mt-5">
                {copy.browse}
                <ArrowRight className="h-4 w-4 rtl-flip" />
              </Link>
            </div>
          )}

          <div className="mt-4 divide-y divide-line-soft border-t border-line">
            {orders?.map((order) => {
              const open = openOrder === order.id;
              const units = order.items.reduce((sum, item) => sum + item.qty, 0);
              return (
                <article key={order.id} className="py-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex border px-2 py-0.5 text-[10px] ${
                            statusStyles[order.status] ?? "border-line text-mist"
                          }`}
                        >
                          {copy.statuses[order.status] ?? order.status}
                        </span>
                        <span dir="ltr" className="text-[12px] text-chalk tabular-nums">
                          {order.number}
                        </span>
                        <span className="text-[10px] text-dim">{formatDate(order.createdAt, locale)}</span>
                      </div>
                      <p className="mt-1.5 text-[12px] text-mist">
                        {toLocaleDigits(units, locale)} {copy.items} · {formatPrice(order.total, locale)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setOpenOrder(open ? null : order.id)}
                      aria-expanded={open}
                      className="text-[11px] text-dim underline decoration-line underline-offset-4 transition-colors hover:text-chalk"
                    >
                      {open ? copy.hideOrder : copy.viewOrder}
                    </button>
                  </div>

                  {open && (
                    <div className="mt-4 grid gap-4 border border-line-soft bg-ink-soft p-4 sm:grid-cols-2">
                      <ul className="space-y-2">
                        {order.items.map((item) => (
                          <li key={`${item.slug}-${item.variant ?? ""}`} className="flex justify-between gap-3 text-[11.5px]">
                            <span className="text-mist">
                              {toLocaleDigits(item.qty, locale)} × {item.name}
                              {item.variant ? ` · ${item.variant}` : ""}
                            </span>
                            <span className="shrink-0 text-dim tabular-nums">
                              {formatPrice(item.unitPrice * item.qty, locale)}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <dl className="space-y-2 text-[11.5px]">
                        <div className="flex justify-between gap-3">
                          <dt className="text-dim">{copy.shipping}</dt>
                          <dd className="text-mist">
                            {order.shipping === 0 ? (
                              <span className="inline-flex items-center gap-1 text-signal">
                                <Check className="h-3 w-3" />
                                {formatPrice(0, locale)}
                              </span>
                            ) : (
                              formatPrice(order.shipping, locale)
                            )}
                          </dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-dim">{copy.payment}</dt>
                          <dd className="text-mist">{copy.payments[order.paymentMethod]}</dd>
                        </div>
                        <div className="flex justify-between gap-3">
                          <dt className="text-dim">{copy.shipping}</dt>
                          <dd className="text-mist">{copy.shippings[order.shippingMethod]}</dd>
                        </div>
                        <div className="flex justify-between gap-3 border-t border-line-soft pt-2">
                          <dt className="text-dim">{copy.total}</dt>
                          <dd className="text-chalk tabular-nums">{formatPrice(order.total, locale)}</dd>
                        </div>
                        <div className="pt-1">
                          <dt className="text-dim">{copy.address}</dt>
                          <dd className="mt-0.5 text-mist">{order.address}</dd>
                          <dd className="text-[10px] text-dim">
                            {order.city}
                            {order.postalCode ? ` · ${order.postalCode}` : ""}
                          </dd>
                          {order.note && <dd className="mt-1 text-[10px] text-dim">{order.note}</dd>}
                        </div>
                      </dl>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
