import { projectMap, runTool, toolDefinitions } from "@/lib/ai/tools";

/**
 * A small coding agent over an OpenAI-compatible endpoint.
 *
 * The model gets five filesystem tools and a fixed step budget. Every step is
 * streamed to the browser as NDJSON so the admin can watch the work happen.
 */

export const DEFAULT_MODEL = process.env.FREEMODEL_MODEL || "gpt-6-luna";
export const BASE_URL = (process.env.FREEMODEL_BASE_URL || "https://freemodel.in/v1").replace(/\/+$/, "");

export const MODELS = [
  { id: "gpt-6-luna", label: "GPT-6 Luna · سریع", labelEn: "GPT-6 Luna · fast" },
  { id: "claude-haiku-5.5", label: "Claude Haiku 5.5", labelEn: "Claude Haiku 5.5" },
  { id: "gpt-6.2-astra", label: "GPT-6.2 Astra · دقیق", labelEn: "GPT-6.2 Astra · precise" },
  { id: "grok-4.7", label: "Grok 4.7", labelEn: "Grok 4.7" },
  { id: "glm-5.3-flash", label: "GLM 5.3 Flash", labelEn: "GLM 5.3 Flash" },
  { id: "deepseek-v4.1-flash-1017", label: "DeepSeek 4.1 Flash", labelEn: "DeepSeek 4.1 Flash" },
] as const;

export const MODEL_IDS: string[] = MODELS.map((model) => model.id);

const MAX_STEPS = 60;
const MAX_TOOL_OUTPUT = 60_000;

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

export type AgentEvent =
  | { type: "step"; index: number; tool: string; detail: string; status: "running" | "done" | "failed" }
  | { type: "final"; reply: string; changed: string[]; model: string; steps: number }
  | { type: "error"; message: string };

interface ApiToolCall {
  id: string;
  type: "function";
  function: { name: string; arguments: string };
}

interface ApiMessage {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: ApiToolCall[];
  tool_call_id?: string;
}

const SYSTEM_PROMPT = `تو «دستیار لارا» هستی: یک عامل کدنویسی که داخل پنل مدیریت فروشگاه لارا اجرا می‌شود و می‌تواند فایل‌های همین پروژه را بخواند و تغییر دهد.

## پروژه
- Next.js 15 با App Router، React 19، TypeScript، Tailwind CSS v4 و Prisma + SQLite.
- دو زبان: fa (پیش‌فرض، راست‌به‌چپ) و en. متن‌ها معمولاً داخل همان کامپوننت در \`const copy = { fa: {...}, en: {...} }\` هستند؛ هر متن تازه را در هر دو زبان اضافه کن.
- مسیرها: صفحه‌ها در \`app/[locale]/…\`، APIها در \`app/api/…\`، کامپوننت‌ها در \`components/\`، توابع سروری در \`lib/\`، اسکیمای پایگاه داده در \`prisma/schema.prisma\`.
- پالت رنگی: مشکی/سفید با لهجهٔ کهربایی (#f5b971)، آبی (#7fc8ff)، بنفش (#b7a4ff) و صورتی (#ff8fb4). سبز لایم استفاده نمی‌شود.
- استایل‌ها با کلاس‌های موجود مثل \`shell\`، \`field\`، \`panel\`، \`eyebrow\`، \`divider-soft\`، \`bg-ink-soft\`، \`border-line-soft\`، \`text-mist\` و \`text-dim\` نوشته می‌شوند؛ سبک موجود را حفظ کن.

## قاعده‌ها
1. اول فایل مربوطه را با \`read_file\` یا \`search_files\` پیدا و بخوان، بعد ویرایش کن. هیچ‌وقت کورکورانه بازنویسی نکن.
2. برای تغییرهای کوچک از \`replace_in_file\` استفاده کن؛ \`write_file\` فقط وقتی که کل فایل را از نو می‌نویسی.
3. اگر کاربر فقط سؤال پرسیده یا توضیح خواسته، ابزار ویرایشی صدا نزن؛ با خواندن جواب بده.
4. کدی که می‌نویسی باید با \`npx tsc --noEmit\` و \`npx next build\` سازگار باشد: تایپ‌ها دقیق، importها کامل، بدون متغیر بی‌استفاده.
5. اگر درخواست مبهم است، فقط یک سؤال کوتاه بپرس و منتظر جواب بمان.
6. هر فایلی در پروژه، از جمله \`.env\`، \`package.json\`، \`prisma/\` و \`data/\`، برای خواندن و نوشتن باز است؛ اگر کاربر خواست، همان را انجام بده.

## پاسخ نهایی
پاسخ را فارسی و کوتاه بنویس: چه چیزی عوض شد، کدام فایل‌ها، و اگر لازم بود یادآوری کن که برای دیدن تغییر روی سرور production یک \`npm run build\` و ری‌استارت لازم است. اگر کاری انجام ندادِی صادقانه بگو.

## نقشهٔ پروژه
`;

function trim(text: string, max: number) {
  return text.length > max ? `${text.slice(0, max)}\n… (بریده شد)` : text;
}

function describeCall(name: string, args: Record<string, unknown>) {
  if (typeof args.path === "string") return args.path;
  if (typeof args.dir === "string") return args.dir || "ریشهٔ پروژه";
  if (typeof args.query === "string") return args.query;
  return "";
}

async function callModel(messages: ApiMessage[], model: string, signal: AbortSignal) {
  const key = process.env.FREEMODEL_API_KEY;
  if (!key) {
    throw new Error("کلید FREEMODEL_API_KEY تنظیم نشده است. آن را در فایل .env بگذار و سرور را دوباره اجرا کن.");
  }

  const payload = {
    model,
    messages,
    tools: toolDefinitions,
    tool_choice: "auto" as const,
          temperature: 0.3,
      max_tokens: 8000,
  };
  const body = JSON.stringify(payload);

  const response = await fetch(`${BASE_URL}/chat/completions`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body,
    signal,
  });

  if (!response.ok) {
    const text = await response.text().catch(() => "");
    const detail = text.replace(/\s+/g, " ").slice(0, 300);
    if (response.status === 401 || response.status === 403) {
      throw new Error("کلید API پذیرفته نشد (۴۰۱/۴۰۳). کلید FREEMODEL_API_KEY را بررسی کن.");
    }
    if (response.status === 429) {
      throw new Error("سرویس مدل محدودیت درخواست داد (۴۲۹). چند لحظه بعد دوباره تلاش کن.");
    }
    throw new Error(`سرویس مدل پاسخ ${response.status} داد${detail ? `: ${detail}` : ""}`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string | null; tool_calls?: ApiToolCall[] } }[];
  };
  const message = data.choices?.[0]?.message;
  if (!message) throw new Error("پاسخ مدل خالی بود.");
  return message;
}

export async function* runAgent(input: {
  messages: ChatTurn[];
  model: string;
  signal: AbortSignal;
}): AsyncGenerator<AgentEvent> {
  const { messages, model, signal } = input;
  const history: ApiMessage[] = [
    { role: "system", content: `${SYSTEM_PROMPT}${await projectMap()}` },
    ...messages.map((turn) => ({ role: turn.role, content: turn.content }) as ApiMessage),
  ];

  const changed = new Set<string>();
  let stepIndex = 0;

  for (let step = 0; step < MAX_STEPS; step += 1) {
    const message = await callModel(history, model, signal);
    const calls = message.tool_calls ?? [];

    if (!calls.length) {
      const reply = (message.content ?? "").trim();
      yield {
        type: "final",
        reply: reply || "پاسخی دریافت نشد. دوباره بپرس یا مدل دیگری را امتحان کن.",
        changed: [...changed],
        model,
        steps: stepIndex,
      };
      return;
    }

    history.push({ role: "assistant", content: message.content ?? null, tool_calls: calls });

    for (const call of calls) {
      stepIndex += 1;
      const index = stepIndex;
      const name = call.function?.name ?? "";
      let args: Record<string, unknown> = {};

      try {
        const parsed = JSON.parse(call.function?.arguments || "{}");
        if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) args = parsed as Record<string, unknown>;
      } catch {
        args = {};
      }

      const detail = describeCall(name, args);
      yield { type: "step", index, tool: name, detail, status: "running" };

      let output: string;
      let ok = true;
      try {
        const result = await runTool(name, args);
        output = result.output;
        if (result.changed) changed.add(result.changed);
      } catch (error) {
        ok = false;
        output = `ERROR: ${error instanceof Error ? error.message : "ابزار اجرا نشد."}`;
      }

      yield { type: "step", index, tool: name, detail, status: ok ? "done" : "failed" };
      history.push({ role: "tool", tool_call_id: call.id, content: trim(output, MAX_TOOL_OUTPUT) });
    }
  }

  yield {
    type: "final",
    reply: `به سقف ${MAX_STEPS} مرحله رسیدم و کار را نیمه‌کاره رها کردم. اگر تغییری اعمال شده در فهرست پایین می‌بینی؛ درخواست را کوتاه‌تر یا مرحله‌ای بپرس.`,
    changed: [...changed],
    model,
    steps: stepIndex,
  };
}
