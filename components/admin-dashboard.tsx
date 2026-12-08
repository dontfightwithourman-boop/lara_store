"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AdminAi } from "@/components/admin-ai";
import { AdminProducts } from "@/components/admin-products";
import { AdminSettings } from "@/components/admin-settings";
import { useShop } from "@/components/shop-provider";
import { ArrowRight, Card, Check, Close, Star } from "@/components/icons";
import { formatCompactPrice, formatNumber, formatPrice, toLocaleDigits } from "@/lib/catalog";
import type { AdminStats } from "@/lib/stats";
import type { Locale } from "@/lib/types";

type Tab = "overview" | "assistant" | "products" | "orders" | "reviews" | "inbox" | "settings";

interface AdminOrder {
  id: string;
  number: string;
  customerName: string;
  phone: string;
  email: string | null;
  city: string;
  address: string;
  postalCode: string | null;
  note: string | null;
  status: string;
  paymentMethod: string;
  shippingMethod: string;
  subtotal: number;
  shipping: number;
  total: number;
  createdAt: string;
  items: { slug: string; name: string; variant: string | null; unitPrice: number; qty: number }[];
}

interface AdminReview {
  id: string;
  productSlug: string;
  productName: string;
  rating: number;
  title: string;
  body: string;
  status: string;
  verified: boolean;
  createdAt: string;
  user: { name: string; email: string };
}

interface AdminMessage {
  id: string;
  name: string;
  contact: string;
  topic: string;
  orderNumber: string | null;
  message: string;
  status: string;
  createdAt: string;
}

const copy = {
  fa: {
    eyebrow: "مدیریت فروشگاه",
    title: "نمای زندهٔ فروشگاه",
    lead: "همهٔ اعداد از سفارش‌های واقعی در پایگاه داده خوانده می‌شوند. هر سفارش تازه، در بازهٔ بعدی همین‌جا ظاهر می‌شود.",
    live: "زنده",
    updated: "آخرین به‌روزرسانی",
    refresh: "به‌روزرسانی",
    autoNote: "خودکار هر ۱۵ ثانیه",
    storefront: "دیدن فروشگاه",
    tabs: {
      overview: "نمای کلی",
      assistant: "دستیار",
      products: "محصولات",
      orders: "سفارش‌ها",
      reviews: "نظرها",
      inbox: "پیام‌ها",
      settings: "تنظیمات",
    },
    kpi: {
      revenue: "فروش ۳۰ روز",
      orders: "سفارش‌های ۳۰ روز",
      average: "میانگین سبد",
      active: "سفارش در جریان",
    },
    vs: "نسبت به ۳۰ روز قبل",
    noBaseline: "دورهٔ قبل داده‌ای نداشت",
    secondary: {
      customers: "خریداران",
      units: "قلم فروخته‌شده",
      rating: "میانگین امتیاز",
      pendingReviews: "نظر در انتظار",
      newMessages: "پیام جدید",
    },
    chart: { title: "درآمد ماهانه", note: "۱۲ ماه اخیر، تومان", empty: "هنوز فروشی ثبت نشده" },
    top: { title: "پرفروش‌ها", note: "۳۰ روز اخیر، بر پایهٔ مبلغ" },
    statusTitle: "وضعیت سفارش‌ها",
    recent: "سفارش‌های اخیر",
    th: { order: "سفارش", customer: "مشتری", total: "مبلغ", status: "وضعیت" },
    statuses: {
      PENDING: "در انتظار پرداخت",
      PAID: "پرداخت‌شده",
      PACKING: "در حال بسته‌بندی",
      SHIPPED: "ارسال‌شده",
      DELIVERED: "تحویل‌شده",
      CANCELLED: "لغوشده",
    },
    payments: { gateway: "درگاه بانکی", snappay: "اسنپ‌پی", cod: "پرداخت در محل" },
    shippings: { pishtaz: "پیشتاز", tipax: "تیپاکس", courier: "پیک تهران" },
    orders: {
      title: "همهٔ سفارش‌ها",
      search: "جست‌وجوی شماره، نام یا موبایل",
      filter: "وضعیت",
      all: "همه",
      empty: "هنوز سفارشی ثبت نشده. اولین سفارش از فروشگاه، همین‌جا با وضعیت «در انتظار پرداخت» ظاهر می‌شود.",
      items: "اقلام",
      contact: "تماس",
      address: "نشانی",
      note: "یادداشت",
      none: "—",
      count: "سفارش",
    },
    reviews: {
      title: "نظرهای خریداران",
      pending: "در انتظار",
      approved: "منتشرشده",
      rejected: "ردشده",
      all: "همه",
      approve: "تأیید و انتشار",
      reject: "رد",
      empty: "نظری در این وضعیت نیست.",
      verified: "خرید تأییدشده",
      guest: "خریدار",
    },
    inbox: {
      title: "صندوق پیام‌ها",
      new: "جدید",
      handled: "بررسی‌شده",
      all: "همه",
      markHandled: "بررسی شد",
      markNew: "بازگشت به جدید",
      empty: "پیامی در این وضعیت نیست.",
      order: "سفارش",
      reply: "پاسخ",
    },
    loading: "در حال خواندن داده…",
    failed: "خواندن داده ممکن نشد.",
    retry: "تلاش دوباره",
    error: "به‌روزرسانی ممکن نشد.",
    stockTitle: "موجودی کم",
    stockOk: "همهٔ محصولات موجودی کافی دارند.",
    customersTitle: "خریداران برتر",
    saveNote: "تغییر وضعیت بلافاصله ذخیره می‌شود.",
  },
  en: {
    eyebrow: "Operations",
    title: "Live store overview",
    lead: "Every number is read from real orders in the database. A new order appears here on the next refresh.",
    live: "Live",
    updated: "Last updated",
    refresh: "Refresh",
    autoNote: "Automatic every 15s",
    storefront: "View storefront",
    tabs: {
      overview: "Overview",
      assistant: "Assistant",
      products: "Products",
      orders: "Orders",
      reviews: "Reviews",
      inbox: "Inbox",
      settings: "Settings",
    },
    kpi: {
      revenue: "Revenue, 30d",
      orders: "Orders, 30d",
      average: "Average order",
      active: "Orders in progress",
    },
    vs: "vs. previous 30 days",
    noBaseline: "No data in the previous period",
    secondary: {
      customers: "Customers",
      units: "Units sold",
      rating: "Average rating",
      pendingReviews: "Reviews waiting",
      newMessages: "New messages",
    },
    chart: { title: "Monthly revenue", note: "Last 12 months, toman", empty: "No sales recorded yet" },
    top: { title: "Top sellers", note: "Last 30 days, by revenue" },
    statusTitle: "Order status",
    recent: "Recent orders",
    th: { order: "Order", customer: "Customer", total: "Total", status: "Status" },
    statuses: {
      PENDING: "Awaiting payment",
      PAID: "Paid",
      PACKING: "Packing",
      SHIPPED: "Shipped",
      DELIVERED: "Delivered",
      CANCELLED: "Cancelled",
    },
    payments: { gateway: "Bank gateway", snappay: "Snapp Pay", cod: "Cash on delivery" },
    shippings: { pishtaz: "Pishtaz", tipax: "Tipax", courier: "Tehran courier" },
    orders: {
      title: "All orders",
      search: "Search number, name or mobile",
      filter: "Status",
      all: "All",
      empty: "No orders yet. The first order from the storefront lands here as awaiting payment.",
      items: "Items",
      contact: "Contact",
      address: "Address",
      note: "Note",
      none: "—",
      count: "orders",
    },
    reviews: {
      title: "Customer reviews",
      pending: "Waiting",
      approved: "Published",
      rejected: "Rejected",
      all: "All",
      approve: "Approve and publish",
      reject: "Reject",
      empty: "No reviews in this state.",
      verified: "Verified purchase",
      guest: "Customer",
    },
    inbox: {
      title: "Message inbox",
      new: "New",
      handled: "Handled",
      all: "All",
      markHandled: "Mark handled",
      markNew: "Move back to new",
      empty: "No messages in this state.",
      order: "Order",
      reply: "Reply",
    },
    loading: "Loading data…",
    failed: "Could not load this data.",
    retry: "Try again",
    error: "The refresh failed.",
    stockTitle: "Low stock",
    stockOk: "Every product has enough stock.",
    customersTitle: "Top customers",
    saveNote: "Status changes save immediately.",
  },
};

const STATUS_ORDER = ["PENDING", "PAID", "PACKING", "SHIPPED", "DELIVERED", "CANCELLED"] as const;

const statusTone: Record<string, string> = {
  PENDING: "border-amber-500/40 text-amber-400",
  PAID: "border-signal/40 text-signal",
  PACKING: "border-line text-mist",
  SHIPPED: "border-line text-chalk",
  DELIVERED: "border-line-soft text-dim",
  CANCELLED: "border-line-soft text-dim",
};

function shortDate(value: string, locale: Locale) {
  try {
    return new Intl.DateTimeFormat(locale === "fa" ? "fa-IR" : "en-US", {
      dateStyle: "medium",
      timeStyle: "short",
    }).format(new Date(value));
  } catch {
    return value.slice(0, 16).replace("T", " ");
  }
}

function Delta({ value, t }: { value: number | null; t: (typeof copy)["fa"] }) {
  if (value === null) return <span className="text-[10px] text-dim">{t.noBaseline}</span>;
  const negative = value < 0;
  return (
    <span className={`text-[11px] tabular-nums ${negative ? "text-dim" : "text-signal"}`}>
      {negative ? "−" : "+"}
      {Math.abs(value)}%
    </span>
  );
}

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value}/5`}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          className={`h-3 w-3 ${star <= value ? "text-signal" : "text-line"}`}
          fill={star <= value ? "currentColor" : "none"}
        />
      ))}
    </span>
  );
}

export function AdminDashboard({ locale, adminName }: { locale: Locale; adminName: string }) {
  const { path } = useShop();
  const router = useRouter();
  const t: (typeof copy)["fa"] = copy[locale];

  const [tab, setTab] = useState<Tab>("overview");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [orders, setOrders] = useState<AdminOrder[] | null>(null);
  const [reviews, setReviews] = useState<AdminReview[] | null>(null);
  const [messages, setMessages] = useState<AdminMessage[] | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [reviewFilter, setReviewFilter] = useState<"PENDING" | "APPROVED" | "REJECTED" | "ALL">("PENDING");
  const [messageFilter, setMessageFilter] = useState<"NEW" | "HANDLED" | "ALL">("NEW");

  const handleAuth = useCallback(
    (status: number) => {
      if (status === 401) router.replace(`${path("/login")}?next=${encodeURIComponent(path("/admin"))}`);
    },
    [router, path],
  );

  const loadStats = useCallback(async () => {
    try {
      const response = await fetch(`/api/admin/stats?calendar=${locale === "fa" ? "jalali" : "gregory"}`, {
        cache: "no-store",
      });
      handleAuth(response.status);
      if (!response.ok) {
        setFailed(t.failed);
        return;
      }
      setStats((await response.json()) as AdminStats);
      setFailed(null);
    } catch {
      setFailed(t.error);
    }
  }, [handleAuth, t, locale]);

  const loadOrders = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/orders", { cache: "no-store" });
      handleAuth(response.status);
      if (!response.ok) {
        setFailed(t.failed);
        return;
      }
      const data = (await response.json()) as { orders: AdminOrder[] };
      setOrders(data.orders);
    } catch {
      setFailed(t.failed);
    }
  }, [handleAuth, t]);

  const loadReviews = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/reviews", { cache: "no-store" });
      handleAuth(response.status);
      if (!response.ok) {
        setFailed(t.failed);
        return;
      }
      const data = (await response.json()) as { reviews: AdminReview[] };
      setReviews(data.reviews);
    } catch {
      setFailed(t.failed);
    }
  }, [handleAuth, t]);

  const loadMessages = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/feedback", { cache: "no-store" });
      handleAuth(response.status);
      if (!response.ok) {
        setFailed(t.failed);
        return;
      }
      const data = (await response.json()) as { messages: AdminMessage[] };
      setMessages(data.messages);
    } catch {
      setFailed(t.failed);
    }
  }, [handleAuth, t]);

  useEffect(() => {
    void loadStats();
    const timer = window.setInterval(() => void loadStats(), 15_000);

    const onVisible = () => {
      if (document.visibilityState === "visible") void loadStats();
    };
    document.addEventListener("visibilitychange", onVisible);

    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [loadStats]);

  useEffect(() => {
    if (tab === "orders" && orders === null) void loadOrders();
    if (tab === "reviews" && reviews === null) void loadReviews();
    if (tab === "inbox" && messages === null) void loadMessages();
  }, [tab, orders, reviews, messages, loadOrders, loadReviews, loadMessages]);

  async function updateOrder(id: string, status: string) {
    // The select is controlled by order.status, so updating it only after the
    // round trip made it jump back to the old value while saving. Apply it now
    // and undo it if the request fails.
    const previous = orders?.find((order) => order.id === id)?.status;
    setBusyId(id);
    setOrders((current) =>
      current ? current.map((order) => (order.id === id ? { ...order, status } : order)) : current,
    );
    const revert = () => {
      if (!previous) return;
      setOrders((current) =>
        current ? current.map((order) => (order.id === id ? { ...order, status: previous } : order)) : current,
      );
      setFailed(t.failed);
    };
    try {
      const response = await fetch(`/api/admin/orders/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      handleAuth(response.status);
      if (!response.ok) {
        revert();
        return;
      }
      void loadStats();
    } catch {
      revert();
    } finally {
      setBusyId(null);
    }
  }

  async function updateReview(id: string, status: "APPROVED" | "REJECTED") {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/reviews/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (response.ok) {
        setReviews((current) =>
          current ? current.map((review) => (review.id === id ? { ...review, status } : review)) : current,
        );
        void loadStats();
      } else {
        handleAuth(response.status);
        setFailed(t.failed);
      }
    } catch {
      setFailed(t.error);
    } finally {
      setBusyId(null);
    }
  }

  async function updateMessage(id: string, status: "NEW" | "HANDLED") {
    setBusyId(id);
    try {
      const response = await fetch(`/api/admin/feedback/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (response.ok) {
        setMessages((current) =>
          current ? current.map((message) => (message.id === id ? { ...message, status } : message)) : current,
        );
        void loadStats();
      } else {
        handleAuth(response.status);
        setFailed(t.failed);
      }
    } catch {
      setFailed(t.error);
    } finally {
      setBusyId(null);
    }
  }

  const filteredOrders = useMemo(() => {
    if (!orders) return [];
    const needle = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "ALL" && order.status !== statusFilter) return false;
      if (!needle) return true;
      return [order.number, order.customerName, order.phone, order.city]
        .join(" ")
        .toLowerCase()
        .includes(needle);
    });
  }, [orders, query, statusFilter]);

  const chartMax = stats ? Math.max(...stats.months.map((month) => month.revenue), 1) : 1;

  return (
    <div className="shell py-8 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line pb-6">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <p className="eyebrow">{t.eyebrow}</p>
            <span className="inline-flex items-center gap-1.5 border border-signal/40 px-2 py-0.5 text-[9px] text-signal">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal" />
              {t.live}
            </span>
          </div>
          <h1 className="mt-3 font-display text-[clamp(1.7rem,3.4vw,2.3rem)]">{t.title}</h1>
          <p className="mt-2 max-w-[620px] text-[12px] leading-relaxed text-mist">{t.lead}</p>
          <p className="mt-2 text-[11px] text-dim">
            {adminName}
            {stats && (
              <>
                {" · "}
                {t.updated} {shortDate(stats.generatedAt, locale)} · {t.autoNote}
              </>
            )}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void loadStats()}
            className="border border-line px-3 py-2 text-[11px] text-mist transition-colors hover:border-mist/40 hover:text-chalk"
          >
            {t.refresh}
          </button>
          <Link
            href={path("/collections/all")}
            className="flex items-center gap-1.5 text-[11px] text-dim transition-colors hover:text-chalk"
          >
            {t.storefront}
            <ArrowRight className="h-3.5 w-3.5 rtl-flip" />
          </Link>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-1 border-b border-line-soft">
        {(Object.keys(t.tabs) as Tab[]).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            aria-pressed={tab === key}
            className={`-mb-px border-b px-4 py-2.5 text-[12.5px] transition-colors ${
              tab === key ? "border-chalk text-chalk" : "border-transparent text-dim hover:text-mist"
            }`}
          >
            {t.tabs[key]}
            {key === "reviews" && Boolean(stats?.reviews.pending) && (
              <span className="ms-2 inline-flex min-w-[16px] items-center justify-center rounded-full bg-signal px-1 text-[9px] text-ink">
                {toLocaleDigits(stats!.reviews.pending, locale)}
              </span>
            )}
            {key === "inbox" && Boolean(stats?.feedbackNew) && (
              <span className="ms-2 inline-flex min-w-[16px] items-center justify-center rounded-full bg-signal px-1 text-[9px] text-ink">
                {toLocaleDigits(stats!.feedbackNew, locale)}
              </span>
            )}
          </button>
        ))}
      </div>

      {failed && <p className="mt-4 border border-signal/40 bg-signal-soft px-3 py-2 text-[11.5px] text-signal">{failed}</p>}

      {tab === "overview" && (
        <div className="mt-6">
          {!stats ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((key) => (
                <div key={key} className="h-[104px] animate-pulse border border-line-soft bg-surface/40" />
              ))}
              <p className="text-[11px] text-dim">{t.loading}</p>
            </div>
          ) : (
            <>
              <div className="grid gap-px border border-line-soft bg-line-soft sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: t.kpi.revenue, value: formatPrice(stats.revenue, locale), delta: stats.deltas.revenue },
                  { label: t.kpi.orders, value: formatNumber(stats.orders, locale), delta: stats.deltas.orders },
                  { label: t.kpi.average, value: formatPrice(stats.averageOrder, locale), delta: stats.deltas.averageOrder },
                  { label: t.kpi.active, value: toLocaleDigits(stats.activeOrders, locale), delta: null },
                ].map((kpi) => (
                  <div key={kpi.label} className="bg-ink p-5">
                    <p className="text-[11px] text-dim">{kpi.label}</p>
                    <p className="mt-3 font-display text-[22px] leading-none tabular-nums">{kpi.value}</p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <Delta value={kpi.delta} t={t} />
                      {kpi.delta !== null && <span className="text-[10px] text-dim">{t.vs}</span>}
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {[
                  { label: t.secondary.customers, value: toLocaleDigits(stats.customers, locale) },
                  { label: t.secondary.units, value: toLocaleDigits(stats.units, locale) },
                  { label: t.secondary.rating, value: stats.reviews.average ? toLocaleDigits(stats.reviews.average, locale) : "—" },
                  { label: t.secondary.pendingReviews, value: toLocaleDigits(stats.reviews.pending, locale) },
                  { label: t.secondary.newMessages, value: toLocaleDigits(stats.feedbackNew, locale) },
                ].map((item) => (
                  <div key={item.label} className="border border-line-soft px-4 py-3">
                    <p className="text-[10px] text-dim">{item.label}</p>
                    <p className="mt-1 font-display text-[16px] tabular-nums">{item.value}</p>
                  </div>
                ))}
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
                <section className="border border-line-soft bg-ink-soft p-5 md:p-6">
                  <div className="flex items-end justify-between gap-4">
                    <div>
                      <h2 className="font-display text-[14px]">{t.chart.title}</h2>
                      <p className="mt-1 text-[11px] text-dim">{t.chart.note}</p>
                    </div>
                    <p className="font-display text-[15px] tabular-nums">
                      {formatCompactPrice(stats.months.reduce((sum, month) => sum + month.revenue, 0), locale)}
                    </p>
                  </div>

                  <div className="mt-6 flex h-[210px] items-end gap-1 sm:gap-2">
                    {stats.months.map((month) => (
                      <div key={month.key} className="group flex h-full flex-1 flex-col justify-end gap-2">
                        <div className="relative flex-1">
                          <div
                            className="absolute bottom-0 w-full bg-surface-2 transition-colors duration-300 group-hover:bg-mist/25"
                            style={{ height: `${Math.max((month.revenue / chartMax) * 100, month.revenue > 0 ? 2 : 0)}%` }}
                            title={`${month.label} · ${formatPrice(month.revenue, locale)}`}
                          >
                            {month.revenue > 0 && (
                              <span className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-l from-rgb-2 via-rgb-3 to-rgb-1" />
                            )}
                          </div>
                        </div>
                        <span className="text-center text-[8px] text-dim">{month.label}</span>
                      </div>
                    ))}
                  </div>
                  {stats.months.every((month) => month.revenue === 0) && (
                    <p className="mt-3 text-[11px] text-dim">{t.chart.empty}</p>
                  )}
                </section>

                <section className="border border-line-soft bg-ink-soft p-5 md:p-6">
                  <h2 className="font-display text-[14px]">{t.top.title}</h2>
                  <p className="mt-1 text-[11px] text-dim">{t.top.note}</p>
                  {stats.top.length === 0 ? (
                    <p className="mt-5 text-[11px] text-dim">{t.chart.empty}</p>
                  ) : (
                    <ul className="mt-5 space-y-4">
                      {stats.top.map((entry) => (
                        <li key={entry.slug}>
                          <div className="flex items-baseline justify-between gap-3">
                            <p className="truncate text-[12px] text-chalk">{entry.name}</p>
                            <p className="shrink-0 text-[11px] text-mist tabular-nums">
                              {toLocaleDigits(entry.units, locale)}
                            </p>
                          </div>
                          <div className="mt-1.5 flex items-center gap-3">
                            <div className="h-[2px] flex-1 bg-line">
                              <div
                                className="h-full bg-gradient-to-r from-rgb-2 to-rgb-3"
                                style={{ width: `${(entry.revenue / stats.top[0].revenue) * 100}%` }}
                              />
                            </div>
                            <span className="text-[10px] text-dim tabular-nums">
                              {formatCompactPrice(entry.revenue, locale)}
                            </span>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>

              <div className="mt-6 grid gap-6 lg:grid-cols-[1.55fr_1fr]">
                <section className="min-w-0 border border-line-soft bg-ink-soft">
                  <div className="flex items-center justify-between border-b border-line-soft px-5 py-4">
                    <h2 className="font-display text-[14px]">{t.recent}</h2>
                    <button
                      type="button"
                      onClick={() => setTab("orders")}
                      className="text-[10px] text-dim transition-colors hover:text-chalk"
                    >
                      {t.tabs.orders}
                    </button>
                  </div>
                  <div className="w-full max-w-full overflow-x-auto">
                    <table className="table-hover w-full min-w-[520px] text-start">
                      <thead>
                        <tr className="text-[10px] text-dim">
                          <th className="px-5 py-3 text-start font-normal">{t.th.order}</th>
                          <th className="px-5 py-3 text-start font-normal">{t.th.customer}</th>
                          <th className="px-5 py-3 text-start font-normal">{t.th.total}</th>
                          <th className="px-5 py-3 text-start font-normal">{t.th.status}</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stats.recent.length === 0 && (
                          <tr>
                            <td colSpan={4} className="px-5 py-8 text-[11.5px] text-dim">
                              {t.orders.empty}
                            </td>
                          </tr>
                        )}
                        {stats.recent.map((order) => (
                          <tr key={order.id} className="border-t border-line-soft text-[12px]">
                            <td className="px-5 py-3 text-mist tabular-nums" dir="ltr">
                              {order.number}
                            </td>
                            <td className="px-5 py-3 text-chalk">{order.customerName}</td>
                            <td className="px-5 py-3 text-mist tabular-nums">{formatPrice(order.total, locale)}</td>
                            <td className="px-5 py-3">
                              <span
                                className={`inline-flex border px-2 py-0.5 text-[10px] ${
                                  statusTone[order.status] ?? "border-line text-mist"
                                }`}
                              >
                                {t.statuses[order.status as keyof typeof t.statuses] ?? order.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <p className="border-t border-line-soft px-5 py-3 text-[10px] text-dim">{t.saveNote}</p>
                </section>

                <div className="space-y-6">
                  <section className="border border-line-soft bg-ink-soft p-5">
                    <h2 className="font-display text-[13px]">{t.statusTitle}</h2>
                    <ul className="mt-4 space-y-2.5">
                      {STATUS_ORDER.map((status) => {
                        const count = stats.statusCounts[status] ?? 0;
                        const maxCount = Math.max(...STATUS_ORDER.map((item) => stats.statusCounts[item] ?? 0), 1);
                        return (
                          <li key={status} className="flex items-center gap-3 text-[11px]">
                            <span className="w-[92px] shrink-0 text-dim">{t.statuses[status]}</span>
                            <span className="h-[3px] flex-1 bg-line">
                              <span
                                className="block h-full bg-mist"
                                style={{ width: `${(count / maxCount) * 100}%` }}
                              />
                            </span>
                            <span className="w-7 text-end text-mist tabular-nums">{toLocaleDigits(count, locale)}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </section>

                  <section className="border border-line-soft bg-ink-soft p-5">
                    <h2 className="font-display text-[13px]">{t.stockTitle}</h2>
                    {stats.lowStock.length === 0 ? (
                      <p className="mt-3 text-[11px] text-dim">{t.stockOk}</p>
                    ) : (
                      <ul className="mt-3 space-y-2">
                        {stats.lowStock.map((product) => (
                          <li key={product.slug} className="flex justify-between gap-3 text-[11px]">
                            <Link href={path(`/product/${product.slug}`)} className="text-mist hover:text-chalk">
                              {product.name}
                            </Link>
                            <span className="text-signal tabular-nums">{toLocaleDigits(product.stock, locale)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>

                  <section className="border border-line-soft bg-ink-soft p-5">
                    <h2 className="font-display text-[13px]">{t.customersTitle}</h2>
                    {stats.topCustomers.length === 0 ? (
                      <p className="mt-3 text-[11px] text-dim">{t.orders.empty}</p>
                    ) : (
                      <ul className="mt-3 space-y-2.5">
                        {stats.topCustomers.map((customer) => (
                          <li key={customer.email} className="flex items-baseline justify-between gap-3 text-[11px]">
                            <span className="min-w-0">
                              <span className="block truncate text-mist">{customer.name}</span>
                              <span dir="ltr" className="block truncate text-[10px] text-dim">
                                {customer.email}
                              </span>
                            </span>
                            <span className="shrink-0 text-dim tabular-nums">
                              {toLocaleDigits(customer.orders, locale)} · {formatCompactPrice(customer.total, locale)}
                            </span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </section>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {tab === "assistant" && <AdminAi locale={locale} />}

      {tab === "products" && <AdminProducts locale={locale} onChanged={() => void loadStats()} />}

      {tab === "settings" && <AdminSettings locale={locale} />}

      {tab === "orders" && (
        <div className="mt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-display text-[16px]">
              {t.orders.title}
              {orders && <span className="ms-2 text-[11px] text-dim tabular-nums">{toLocaleDigits(filteredOrders.length, locale)}</span>}
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t.orders.search}
                className="field h-9 w-[230px]"
              />
              <select
                value={statusFilter}
                onChange={(event) => setStatusFilter(event.target.value)}
                className="field h-9 w-[170px] appearance-none"
              >
                <option value="ALL">{t.orders.all}</option>
                {STATUS_ORDER.map((status) => (
                  <option key={status} value={status}>
                    {t.statuses[status]}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {!orders ? (
            <p className="mt-6 text-[11px] text-dim">{t.loading}</p>
          ) : filteredOrders.length === 0 ? (
            <p className="mt-6 border border-line-soft bg-ink-soft p-6 text-[12px] text-mist">{t.orders.empty}</p>
          ) : (
            <div className="mt-4 space-y-3">
              {filteredOrders.map((order) => (
                <article key={order.id} className="border border-line-soft bg-ink-soft">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line-soft px-4 py-3">
                    <div className="flex flex-wrap items-center gap-3">
                      <span dir="ltr" className="text-[12px] text-chalk tabular-nums">
                        {order.number}
                      </span>
                      <span className="text-[10px] text-dim">{shortDate(order.createdAt, locale)}</span>
                      <span className={`border px-2 py-0.5 text-[10px] ${statusTone[order.status] ?? "border-line text-mist"}`}>
                        {t.statuses[order.status as keyof typeof t.statuses] ?? order.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[12px] text-chalk tabular-nums">{formatPrice(order.total, locale)}</span>
                      <select
                        value={order.status}
                        disabled={busyId === order.id}
                        onChange={(event) => void updateOrder(order.id, event.target.value)}
                        className="field h-8 w-[160px] appearance-none text-[11px]"
                        aria-label={t.th.status}
                      >
                        {STATUS_ORDER.map((status) => (
                          <option key={status} value={status}>
                            {t.statuses[status]}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="grid gap-4 px-4 py-3 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                      <p className="text-[10px] text-dim">{t.th.customer}</p>
                      <p className="mt-1 text-[11.5px] text-mist">{order.customerName}</p>
                      <a href={`tel:${order.phone}`} dir="ltr" className="block text-[11px] text-dim hover:text-chalk tabular-nums">
                        {order.phone}
                      </a>
                      {order.email && (
                        <a href={`mailto:${order.email}`} dir="ltr" className="block truncate text-[10px] text-dim hover:text-chalk">
                          {order.email}
                        </a>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] text-dim">{t.orders.items}</p>
                      <ul className="mt-1 space-y-0.5">
                        {order.items.map((item) => (
                          <li key={`${item.slug}-${item.variant ?? ""}`} className="text-[11px] text-mist">
                            {toLocaleDigits(item.qty, locale)} × {item.name}
                            {item.variant ? ` · ${item.variant}` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-[10px] text-dim">{t.orders.address}</p>
                      <p className="mt-1 text-[11px] leading-relaxed text-mist">
                        {order.city} — {order.address}
                      </p>
                      {(order.postalCode || order.note) && (
                        <p className="mt-1 text-[10px] text-dim">
                          {order.postalCode ? order.postalCode : ""}
                          {order.note ? ` · ${order.note}` : ""}
                        </p>
                      )}
                    </div>
                    <div>
                      <p className="text-[10px] text-dim">{t.th.total}</p>
                      <p className="mt-1 text-[11px] text-mist tabular-nums">{formatPrice(order.subtotal, locale)}</p>
                      <p className="text-[10px] text-dim tabular-nums">
                        {t.orders.items} + {formatPrice(order.shipping, locale)}
                      </p>
                      <p className="mt-1 text-[10px] text-dim">
                        {t.payments[order.paymentMethod as keyof typeof t.payments]} ·{" "}
                        {t.shippings[order.shippingMethod as keyof typeof t.shippings]}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "reviews" && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-[16px]">{t.reviews.title}</h2>
            <div className="flex flex-wrap gap-1">
              {(["PENDING", "APPROVED", "REJECTED", "ALL"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setReviewFilter(filter)}
                  aria-pressed={reviewFilter === filter}
                  className={`border px-3 py-1.5 text-[11px] transition-colors ${
                    reviewFilter === filter
                      ? "border-chalk bg-chalk text-ink"
                      : "border-line text-dim hover:text-chalk"
                  }`}
                >
                  {filter === "PENDING"
                    ? t.reviews.pending
                    : filter === "APPROVED"
                      ? t.reviews.approved
                      : filter === "REJECTED"
                        ? t.reviews.rejected
                        : t.reviews.all}
                </button>
              ))}
            </div>
          </div>

          {!reviews ? (
            <p className="mt-6 text-[11px] text-dim">{t.loading}</p>
          ) : (
            <div className="mt-4 space-y-3">
              {reviews
                .filter((review) => reviewFilter === "ALL" || review.status === reviewFilter)
                .map((review) => (
                  <article key={review.id} className="border border-line-soft bg-ink-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Stars value={review.rating} />
                        <span className="text-[11.5px] text-chalk">{review.productName}</span>
                        {review.verified && (
                          <span className="inline-flex items-center gap-1 border border-signal/30 px-1.5 py-0.5 text-[9px] text-signal">
                            <Check className="h-2.5 w-2.5" />
                            {t.reviews.verified}
                          </span>
                        )}
                        <span className="border border-line px-1.5 py-0.5 text-[9px] text-dim">
                          {review.status === "PENDING"
                            ? t.reviews.pending
                            : review.status === "APPROVED"
                              ? t.reviews.approved
                              : t.reviews.rejected}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={busyId === review.id || review.status === "APPROVED"}
                          onClick={() => void updateReview(review.id, "APPROVED")}
                          className="inline-flex items-center gap-1.5 border border-signal/40 px-3 py-1.5 text-[10.5px] text-signal transition-colors hover:bg-signal-soft disabled:opacity-40"
                        >
                          <Check className="h-3 w-3" />
                          {t.reviews.approve}
                        </button>
                        <button
                          type="button"
                          disabled={busyId === review.id || review.status === "REJECTED"}
                          onClick={() => void updateReview(review.id, "REJECTED")}
                          className="inline-flex items-center gap-1.5 border border-line px-3 py-1.5 text-[10.5px] text-dim transition-colors hover:text-chalk disabled:opacity-40"
                        >
                          <Close className="h-3 w-3" />
                          {t.reviews.reject}
                        </button>
                      </div>
                    </div>
                    <h3 className="mt-3 text-[13px] text-chalk">{review.title}</h3>
                    <p className="mt-1.5 text-[12px] leading-[1.9] text-mist">{review.body}</p>
                    <p className="mt-2 text-[10px] text-dim">
                      {review.user.name} · <span dir="ltr">{review.user.email}</span> · {shortDate(review.createdAt, locale)}
                    </p>
                  </article>
                ))}
              {reviews.filter((review) => reviewFilter === "ALL" || review.status === reviewFilter).length === 0 && (
                <p className="border border-line-soft bg-ink-soft p-6 text-[12px] text-mist">{t.reviews.empty}</p>
              )}
            </div>
          )}
        </div>
      )}

      {tab === "inbox" && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-display text-[16px]">{t.inbox.title}</h2>
            <div className="flex flex-wrap gap-1">
              {(["NEW", "HANDLED", "ALL"] as const).map((filter) => (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setMessageFilter(filter)}
                  aria-pressed={messageFilter === filter}
                  className={`border px-3 py-1.5 text-[11px] transition-colors ${
                    messageFilter === filter
                      ? "border-chalk bg-chalk text-ink"
                      : "border-line text-dim hover:text-chalk"
                  }`}
                >
                  {filter === "NEW" ? t.inbox.new : filter === "HANDLED" ? t.inbox.handled : t.inbox.all}
                </button>
              ))}
            </div>
          </div>

          {!messages ? (
            <p className="mt-6 text-[11px] text-dim">{t.loading}</p>
          ) : (
            <div className="mt-4 grid gap-3 lg:grid-cols-2">
              {messages
                .filter((message) => messageFilter === "ALL" || message.status === messageFilter)
                .map((message) => (
                  <article key={message.id} className="border border-line-soft bg-ink-soft p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[12.5px] text-chalk">{message.name}</span>
                        <span className="border border-line px-1.5 py-0.5 text-[9px] text-dim">{message.topic}</span>
                        <span
                          className={`border px-1.5 py-0.5 text-[9px] ${
                            message.status === "NEW" ? "border-signal/40 text-signal" : "border-line text-dim"
                          }`}
                        >
                          {message.status === "NEW" ? t.inbox.new : t.inbox.handled}
                        </span>
                      </div>
                      <span className="text-[10px] text-dim">{shortDate(message.createdAt, locale)}</span>
                    </div>
                    <p className="mt-2.5 text-[12px] leading-[1.9] text-mist">{message.message}</p>
                    {message.orderNumber && (
                      <p className="mt-2 text-[10px] text-dim">
                        {t.inbox.order}: <span dir="ltr">{message.orderNumber}</span>
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-3">
                      <a
                        href={message.contact.includes("@") ? `mailto:${message.contact}` : `tel:${message.contact}`}
                        dir="ltr"
                        className="text-[11px] text-mist hover:text-chalk"
                      >
                        {message.contact}
                      </a>
                      <button
                        type="button"
                        disabled={busyId === message.id}
                        onClick={() =>
                          void updateMessage(message.id, message.status === "NEW" ? "HANDLED" : "NEW")
                        }
                        className="border border-line px-3 py-1.5 text-[10.5px] text-mist transition-colors hover:text-chalk disabled:opacity-50"
                      >
                        {message.status === "NEW" ? t.inbox.markHandled : t.inbox.markNew}
                      </button>
                    </div>
                  </article>
                ))}
              {messages.filter((message) => messageFilter === "ALL" || message.status === messageFilter).length === 0 && (
                <p className="border border-line-soft bg-ink-soft p-6 text-[12px] text-mist">{t.inbox.empty}</p>
              )}
            </div>
          )}
        </div>
      )}

      <p className="mt-8 flex items-center gap-2 text-[10px] text-dim">
        <Card className="h-3.5 w-3.5" />
        {t.saveNote}
      </p>
    </div>
  );
}
