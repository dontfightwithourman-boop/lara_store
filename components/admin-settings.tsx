"use client";

import { useCallback, useEffect, useState } from "react";
import type { Locale } from "@/lib/types";

interface Draft {
  freeShippingThreshold: string;
  shippingFee: string;
  announcementFa: string;
  announcementEn: string;
  supportEmail: string;
  supportPhone: string;
  storeOpen: boolean;
}

const copy = {
  fa: {
    title: "تنظیمات فروشگاه",
    lead: "این مقادیر در همهٔ صفحه‌ها استفاده می‌شوند: هزینهٔ ارسال و آستانهٔ ارسال رایگان در سبد و تسویه، نوار اطلاعیه در بالای سایت و راه‌های تماس در فوتر.",
    shipping: "ارسال",
    threshold: "آستانهٔ ارسال رایگان (تومان)",
    thresholdHint: "سبدهایی با این مبلغ یا بیشتر، ارسال رایگان دارند.",
    fee: "هزینهٔ ارسال (تومان)",
    announcement: "نوار اطلاعیه",
    announcementFa: "متن فارسی",
    announcementEn: "متن انگلیسی",
    announcementHint: "خالی بگذارید تا نوار نمایش داده نشود.",
    contact: "تماس با پشتیبانی",
    email: "ایمیل",
    phone: "تلفن",
    store: "وضعیت فروشگاه",
    open: "سفارش‌ها باز است",
    openHint: "اگر ببندید، ثبت سفارش جدید در API رد می‌شود.",
    save: "ذخیرهٔ تنظیمات",
    saving: "در حال ذخیره…",
    saved: "ذخیره شد.",
    failed: "ذخیره نشد.",
    loading: "در حال خواندن…",
    invalid: "مبلغ‌ها باید عدد باشند.",
  },
  en: {
    title: "Store settings",
    lead: "These values are used across the site: the shipping fee and free-shipping threshold in the bag and checkout, the announcement bar at the top, and the support details in the footer.",
    shipping: "Delivery",
    threshold: "Free shipping threshold (toman)",
    thresholdHint: "Bags at or above this amount ship free.",
    fee: "Shipping fee (toman)",
    announcement: "Announcement bar",
    announcementFa: "Persian text",
    announcementEn: "English text",
    announcementHint: "Leave both empty to hide the bar.",
    contact: "Support contact",
    email: "Email",
    phone: "Phone",
    store: "Store status",
    open: "Orders are open",
    openHint: "Turning this off makes the order API reject new orders.",
    save: "Save settings",
    saving: "Saving…",
    saved: "Saved.",
    failed: "Could not save.",
    loading: "Loading…",
    invalid: "Amounts must be numbers.",
  },
};

export function AdminSettings({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/settings", { cache: "no-store" });
      if (!response.ok) return;
      const data = (await response.json()) as { settings: Record<string, unknown> };
      const settings = data.settings;
      setDraft({
        freeShippingThreshold: String(settings.freeShippingThreshold ?? ""),
        shippingFee: String(settings.shippingFee ?? ""),
        announcementFa: String(settings.announcementFa ?? ""),
        announcementEn: String(settings.announcementEn ?? ""),
        supportEmail: String(settings.supportEmail ?? ""),
        supportPhone: String(settings.supportPhone ?? ""),
        storeOpen: settings.storeOpen !== false,
      });
    } catch {
      setMessage(t.failed);
    }
  }, [t.failed]);

  useEffect(() => {
    void load();
  }, [load]);

  function set(patch: Partial<Draft>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  }

  async function submit() {
    if (!draft) return;
    const freeShippingThreshold = Number(draft.freeShippingThreshold);
    const shippingFee = Number(draft.shippingFee);
    if (!Number.isFinite(freeShippingThreshold) || !Number.isFinite(shippingFee)) {
      setMessage(t.invalid);
      return;
    }

    setBusy(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          freeShippingThreshold: Math.max(0, Math.round(freeShippingThreshold)),
          shippingFee: Math.max(0, Math.round(shippingFee)),
          announcementFa: draft.announcementFa.trim(),
          announcementEn: draft.announcementEn.trim(),
          supportEmail: draft.supportEmail.trim(),
          supportPhone: draft.supportPhone.trim(),
          storeOpen: draft.storeOpen,
        }),
      });
      setMessage(response.ok ? t.saved : t.failed);
    } catch {
      setMessage(t.failed);
    } finally {
      setBusy(false);
    }
  }

  const inputClass =
    "mt-1.5 w-full border border-line bg-ink px-3 py-2 text-[12.5px] text-chalk placeholder:text-dim focus:border-mist/40 focus:outline-none";
  const labelClass = "block text-[11px] text-dim";

  if (!draft) {
    return <p className="mt-6 text-[11px] text-dim">{t.loading}</p>;
  }

  return (
    <section className="mt-6 max-w-[760px]">
      <h2 className="font-display text-[16px]">{t.title}</h2>
      <p className="mt-1 text-[11.5px] leading-relaxed text-mist">{t.lead}</p>

      {message && (
        <p className="mt-4 border border-line px-3 py-2 text-[11.5px] text-mist">{message}</p>
      )}

      <div className="mt-6 space-y-8">
        <div>
          <p className="eyebrow">{t.shipping}</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              {t.threshold}
              <input
                type="number"
                min={0}
                value={draft.freeShippingThreshold}
                onChange={(event) => set({ freeShippingThreshold: event.target.value })}
                className={`${inputClass} tabular-nums`}
              />
              <span className="mt-1 block text-[10px] text-dim">{t.thresholdHint}</span>
            </label>
            <label className={labelClass}>
              {t.fee}
              <input
                type="number"
                min={0}
                value={draft.shippingFee}
                onChange={(event) => set({ shippingFee: event.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </label>
          </div>
        </div>

        <div>
          <p className="eyebrow">{t.announcement}</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              {t.announcementFa}
              <input
                dir="rtl"
                value={draft.announcementFa}
                onChange={(event) => set({ announcementFa: event.target.value })}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              {t.announcementEn}
              <input
                dir="ltr"
                value={draft.announcementEn}
                onChange={(event) => set({ announcementEn: event.target.value })}
                className={inputClass}
              />
            </label>
          </div>
          <span className="mt-1 block text-[10px] text-dim">{t.announcementHint}</span>
        </div>

        <div>
          <p className="eyebrow">{t.contact}</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>
              {t.email}
              <input
                dir="ltr"
                type="email"
                value={draft.supportEmail}
                onChange={(event) => set({ supportEmail: event.target.value })}
                className={inputClass}
              />
            </label>
            <label className={labelClass}>
              {t.phone}
              <input
                dir="ltr"
                value={draft.supportPhone}
                onChange={(event) => set({ supportPhone: event.target.value })}
                className={`${inputClass} tabular-nums`}
              />
            </label>
          </div>
        </div>

        <div>
          <p className="eyebrow">{t.store}</p>
          <label className="mt-3 flex items-start gap-3 text-[12px] text-mist">
            <input
              type="checkbox"
              checked={draft.storeOpen}
              onChange={(event) => set({ storeOpen: event.target.checked })}
              className="mt-0.5"
            />
            <span>
              <span className="block text-chalk">{t.open}</span>
              <span className="mt-1 block text-[10.5px] text-dim">{t.openHint}</span>
            </span>
          </label>
        </div>

        <button
          type="button"
          onClick={() => void submit()}
          disabled={busy}
          className="btn btn-primary disabled:opacity-60"
        >
          {busy ? t.saving : t.save}
        </button>
      </div>
    </section>
  );
}
