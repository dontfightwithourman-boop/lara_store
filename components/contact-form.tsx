"use client";

import { useState } from "react";
import { ArrowRight, Check } from "@/components/icons";
import { useShop } from "@/components/shop-provider";

export function ContactForm() {
  const { chrome, locale } = useShop();
  const topics = chrome.form.topics;
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "",
    email: "",
    topic: topics[0],
    order: "",
    message: "",
  });

  if (sent) {
    return (
      <div className="border border-line bg-ink-soft p-8">
        <span className="flex h-10 w-10 items-center justify-center rounded-full border border-signal/40 text-signal">
          <Check className="h-4 w-4" />
        </span>
        <h2 className="mt-5 font-display text-[22px]">
          {chrome.form.ready}
          {form.name.trim()
            ? `${locale === "fa" ? "،" : ","} ${form.name.trim().split(" ")[0]}`
            : ""}
        </h2>
        <p className="mt-3 max-w-[420px] text-[13px] leading-[1.9] text-mist">
          {chrome.form.readyBody}
        </p>
        <button
          type="button"
          onClick={() => {
            setSent(false);
            setForm({ name: "", email: "", topic: topics[0], order: "", message: "" });
          }}
          className="btn btn-ghost mt-6"
        >
          {chrome.form.again}
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        setSending(true);
        try {
          const response = await fetch("/api/feedback", {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({
              name: form.name,
              contact: form.email,
              topic: form.topic,
              orderNumber: form.order,
              message: form.message,
            }),
          });
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          if (!response.ok) {
            setError(
              data.error === "rate_limited"
                ? locale === "fa"
                  ? "پیام‌های زیادی فرستاده شده. کمی بعد دوباره تلاش کنید."
                  : "Several messages were sent recently. Please try again later."
                : locale === "fa"
                  ? "ارسال پیام ممکن نشد. فیلدها را بررسی و دوباره تلاش کنید."
                  : "The message could not be sent. Check the fields and try again.",
            );
            return;
          }
          setSent(true);
        } catch {
          setError(
            locale === "fa"
              ? "ارتباط برقرار نشد. اتصال اینترنت را بررسی کنید."
              : "Could not reach the server. Check your connection.",
          );
        } finally {
          setSending(false);
        }
      }}
      className="border border-line bg-ink-soft p-6 md:p-8"
    >
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="block">
          <span className="eyebrow">{chrome.form.name}</span>
          <input
            required
            value={form.name}
            onChange={(event) => setForm({ ...form, name: event.target.value })}
            placeholder={chrome.form.namePh}
            className="field mt-2"
          />
        </label>
        <label className="block">
          <span className="eyebrow">{chrome.form.email}</span>
          <input
            required
            value={form.email}
            onChange={(event) => setForm({ ...form, email: event.target.value })}
            placeholder={chrome.form.emailPh}
            className="field mt-2"
            maxLength={160}
          />
        </label>
        <label className="block">
          <span className="eyebrow">{chrome.form.topic}</span>
          <select
            value={form.topic}
            onChange={(event) => setForm({ ...form, topic: event.target.value })}
            className="field mt-2 appearance-none"
          >
            {topics.map((topic) => (
              <option key={topic} value={topic} className="bg-ink">
                {topic}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="eyebrow">{chrome.form.order}</span>
          <input
            value={form.order}
            onChange={(event) => setForm({ ...form, order: event.target.value })}
            placeholder={chrome.form.orderPh}
            dir="ltr"
            className="field mt-2"
          />
        </label>
      </div>

      <label className="mt-5 block">
        <span className="eyebrow">{chrome.form.message}</span>
        <textarea
          required
          rows={5}
          value={form.message}
          onChange={(event) => setForm({ ...form, message: event.target.value })}
          placeholder={chrome.form.messagePh}
          className="field mt-2 resize-none"
        />
      </label>

      {error && (
        <p role="alert" className="mt-4 border border-signal/40 bg-signal-soft px-3 py-2 text-[11.5px] leading-relaxed text-signal">
          {error}
        </p>
      )}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[260px] text-[10px] leading-relaxed text-dim">{chrome.form.demo}</p>
        <button type="submit" disabled={sending} className="btn btn-primary disabled:opacity-60">
          {sending ? (locale === "fa" ? "در حال ارسال…" : "Sending…") : chrome.form.send}
          <ArrowRight className="h-4 w-4 rtl-flip" />
        </button>
      </div>
    </form>
  );
}
