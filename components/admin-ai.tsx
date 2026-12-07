"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, Check, Close } from "@/components/icons";
import type { Locale } from "@/lib/types";

interface Turn {
  role: "user" | "assistant";
  content: string;
}

interface Step {
  index: number;
  tool: string;
  detail: string;
  status: "running" | "done" | "failed";
}

interface ModelOption {
  id: string;
  label: string;
  labelEn: string;
}

const copy = {
  fa: {
    eyebrow: "دستیار کدنویسی",
    title: "با پروژه حرف بزن",
    lead: "این دستیار فایل‌های پروژه را می‌خواند و با درخواست تو تغییر می‌دهد. پیش از هر بازنویسی، یک نسخهٔ پشتیبان در data/ai-backups می‌ماند.",
    model: "مدل",
    placeholder: "مثلاً: فاصله‌های صفحهٔ اصلی را منظم‌تر کن",
    send: "ارسال",
    stop: "توقف",
    clear: "گفتگوی تازه",
    thinking: "دستیار در حال کار است…",
    steps: "مراحل اجرا",
    changed: "فایل‌های تغییرکرده",
    noChange: "هیچ فایلی تغییر نکرد.",
    empty: "هنوز چیزی نپرسیده‌ای. یک درخواست کوتاه بنویس.",
    hint: "Enter برای ارسال · Shift+Enter برای خط تازه",
    rebuild: "برای دیدن تغییرات روی سرور production یک بار npm run build و ری‌استارت لازم است.",
    noKey: "کلید FREEMODEL_API_KEY تنظیم نشده است. آن را در فایل .env بگذار و سرور را دوباره اجرا کن.",
    error: "درخواست ناموفق بود.",
    stopped: "متوقف شد.",
    you: "تو",
    assistant: "دستیار",
    suggestions: [
      "رنگ لهجهٔ دکمه‌ها را کمی گرم‌تر کن",
      "نوار بالای کارت محصول را مرتب‌تر کن",
      "متن خوش‌آمد صفحهٔ اصلی را بازنویسی کن",
    ],
  },
  en: {
    eyebrow: "Coding assistant",
    title: "Talk to the project",
    lead: "This assistant reads project files and edits them on request. Every overwrite leaves a copy under data/ai-backups.",
    model: "Model",
    placeholder: "e.g. tighten the spacing on the home page",
    send: "Send",
    stop: "Stop",
    clear: "New chat",
    thinking: "The assistant is working…",
    steps: "Run log",
    changed: "Changed files",
    noChange: "No files were changed.",
    empty: "Nothing asked yet. Write a short request.",
    hint: "Enter to send · Shift+Enter for a new line",
    rebuild: "Run npm run build and restart to see changes on the production server.",
    noKey: "FREEMODEL_API_KEY is missing. Add it to .env and restart the server.",
    error: "The request failed.",
    stopped: "Stopped.",
    you: "You",
    assistant: "Assistant",
    suggestions: [
      "Warm up the accent colour on buttons",
      "Tidy the top bar of the product card",
      "Rewrite the home page welcome copy",
    ],
  },
};

const toolNames: Record<string, { fa: string; en: string }> = {
  list_files: { fa: "مرور پوشه‌ها", en: "Listed folders" },
  read_file: { fa: "خواندن فایل", en: "Read file" },
  search_files: { fa: "جست‌وجو در کد", en: "Searched code" },
  write_file: { fa: "نوشتن فایل", en: "Wrote file" },
  replace_in_file: { fa: "ویرایش فایل", en: "Edited file" },
};

export function AdminAi({ locale }: { locale: Locale }) {
  const t = copy[locale];

  const [entries, setEntries] = useState<Turn[]>([]);
  const [steps, setSteps] = useState<Step[]>([]);
  const [changed, setChanged] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [models, setModels] = useState<ModelOption[]>([{ id: "gpt-6-luna", label: "GPT-6 Luna", labelEn: "GPT-6 Luna" }]);
  const [model, setModel] = useState("gpt-6-luna");
  const [configured, setConfigured] = useState(true);

  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let alive = true;
    fetch("/api/admin/ai", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { configured?: boolean; defaultModel?: string; models?: ModelOption[] } | null) => {
        if (!alive || !data) return;
        if (typeof data.configured === "boolean") setConfigured(data.configured);
        if (Array.isArray(data.models) && data.models.length) setModels(data.models);
        if (data.defaultModel) setModel(data.defaultModel);
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [entries, steps, busy]);

  useEffect(() => () => abortRef.current?.abort(), []);

  const send = useCallback(async () => {
    const text = draft.trim();
    if (!text || busy || !configured) return;

    const history: Turn[] = [...entries, { role: "user", content: text }];
    setEntries(history);
    setDraft("");
    setError(null);
    setSteps([]);
    setChanged([]);
    setBusy(true);

    const controller = new AbortController();
    abortRef.current = controller;

    const handleLine = (line: string) => {
      let event: Record<string, unknown>;
      try {
        event = JSON.parse(line) as Record<string, unknown>;
      } catch {
        return;
      }

      if (event.type === "step") {
        const step: Step = {
          index: Number(event.index) || 0,
          tool: String(event.tool ?? ""),
          detail: String(event.detail ?? ""),
          status: event.status === "failed" ? "failed" : event.status === "done" ? "done" : "running",
        };
        setSteps((current) => {
          const next = [...current];
          const at = next.findIndex((item) => item.index === step.index);
          if (at >= 0) next[at] = step;
          else next.push(step);
          return next;
        });
        return;
      }

      if (event.type === "final") {
        const changedFiles = Array.isArray(event.changed) ? event.changed.map(String) : [];
        setChanged(changedFiles);
        setEntries((current) => [...current, { role: "assistant", content: String(event.reply ?? "") }]);
        return;
      }

      if (event.type === "error") {
        setError(String(event.message ?? t.error));
      }
    };

    try {
      const response = await fetch("/api/admin/ai", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-12), model }),
        signal: controller.signal,
      });

      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => null)) as { message?: string } | null;
        if (response.status === 401) {
          window.location.href = `/${locale}/login?next=${encodeURIComponent(`/${locale}/admin`)}`;
          return;
        }
        throw new Error(data?.message || t.error);
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) if (line.trim()) handleLine(line);
      }
      if (buffer.trim()) handleLine(buffer);
    } catch (caught) {
      if (caught instanceof DOMException && caught.name === "AbortError") {
        setEntries((current) => [...current, { role: "assistant", content: t.stopped }]);
      } else {
        setError(caught instanceof Error ? caught.message : t.error);
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }, [draft, busy, configured, entries, model, locale, t]);

  const toolLabel = (tool: string) => toolNames[tool]?.[locale] ?? tool;

  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-end justify-between gap-5 border-b border-line-soft pb-5">
        <div>
          <p className="eyebrow">{t.eyebrow}</p>
          <h2 className="mt-2 font-display text-[clamp(1.3rem,2.4vw,1.7rem)]">{t.title}</h2>
          <p className="mt-2 max-w-[640px] text-[11.5px] leading-relaxed text-mist">{t.lead}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-[10.5px] text-dim">
            {t.model}
            <select
              value={model}
              onChange={(event) => setModel(event.target.value)}
              disabled={busy}
              className="select-quiet max-w-[190px]"
            >
              {models.map((item) => (
                <option key={item.id} value={item.id}>
                  {locale === "fa" ? item.label : item.labelEn}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={() => {
              abortRef.current?.abort();
              setEntries([]);
              setSteps([]);
              setChanged([]);
              setError(null);
            }}
            className="border border-line px-3 py-2 text-[10.5px] text-dim transition-colors hover:border-mist/40 hover:text-chalk"
          >
            {t.clear}
          </button>
        </div>
      </div>

      {!configured && (
        <p className="mt-4 border border-signal/40 bg-signal-soft px-3 py-2 text-[11.5px] leading-relaxed text-signal">
          {t.noKey}
        </p>
      )}

      <div className="mt-4 border border-line-soft bg-ink-soft">
        <div className="max-h-[52vh] min-h-[240px] space-y-4 overflow-y-auto px-4 py-5 md:px-6">
          {entries.length === 0 && (
            <div className="py-6">
              <p className="text-[12px] text-mist">{t.empty}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {t.suggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    onClick={() => setDraft(suggestion)}
                    className="chip"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>
          )}

          {entries.map((entry, index) => (
            <div key={`${entry.role}-${index}`} className={entry.role === "user" ? "flex justify-end" : "flex justify-start"}>
              <div
                className={`max-w-[88%] border px-4 py-3 ${
                  entry.role === "user"
                    ? "border-signal/30 bg-signal-soft text-chalk"
                    : "border-line-soft bg-surface/40 text-mist"
                }`}
              >
                <p className="mb-1 text-[9.5px] text-dim">{entry.role === "user" ? t.you : t.assistant}</p>
                <p className="whitespace-pre-wrap text-[12px] leading-[1.95]">{entry.content}</p>
              </div>
            </div>
          ))}

          {busy && (
            <div className="flex items-center gap-2 text-[11px] text-dim">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-signal" />
              {t.thinking}
            </div>
          )}

          <div ref={endRef} />
        </div>

        {steps.length > 0 && (
          <div className="border-t border-line-soft px-4 py-3 md:px-6">
            <p className="text-[10px] text-dim">{t.steps}</p>
            <ul className="mt-2 space-y-1.5">
              {steps.map((step) => (
                <li key={step.index} className="flex items-start gap-2 text-[10.5px]">
                  <span className="mt-1 shrink-0">
                    {step.status === "done" ? (
                      <Check className="h-3 w-3 text-signal" />
                    ) : step.status === "failed" ? (
                      <Close className="h-3 w-3 text-signal" />
                    ) : (
                      <span className="block h-1.5 w-1.5 animate-pulse rounded-full bg-signal" />
                    )}
                  </span>
                  <span className="text-mist">{toolLabel(step.tool)}</span>
                  {step.detail && (
                    <span dir="ltr" className="truncate text-dim">
                      {step.detail}
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {changed.length > 0 && (
          <div className="border-t border-line-soft px-4 py-3 md:px-6">
            <p className="text-[10px] text-dim">{t.changed}</p>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {changed.map((file) => (
                <li key={file} dir="ltr" className="border border-line px-2 py-1 text-[10px] text-mist">
                  {file}
                </li>
              ))}
            </ul>
            <p className="mt-2 text-[10px] text-dim">{t.rebuild}</p>
          </div>
        )}

        <div className="border-t border-line px-4 py-4 md:px-6">
          {error && (
            <p className="mb-3 border border-signal/40 bg-signal-soft px-3 py-2 text-[11px] leading-relaxed text-signal">
              {error}
            </p>
          )}
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  void send();
                }
              }}
              rows={2}
              placeholder={t.placeholder}
              disabled={busy || !configured}
              className="field min-h-[64px] w-full resize-none"
            />
            {busy ? (
              <button
                type="button"
                onClick={() => abortRef.current?.abort()}
                className="flex h-[64px] shrink-0 items-center gap-1.5 border border-line px-4 text-[11px] text-mist transition-colors hover:text-chalk"
              >
                <Close className="h-3.5 w-3.5" />
                {t.stop}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void send()}
                disabled={!draft.trim() || !configured}
                className="flex h-[64px] shrink-0 items-center gap-1.5 border border-signal bg-signal px-4 text-[11px] text-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {t.send}
                <ArrowRight className="h-3.5 w-3.5 rtl-flip" />
              </button>
            )}
          </div>
          <p className="mt-2 text-[10px] text-dim">{t.hint}</p>
        </div>
      </div>
    </div>
  );
}
