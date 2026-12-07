import { promises as fs } from "node:fs";
import path from "node:path";

/**
 * Filesystem tools for the admin coding assistant.
 *
 * The assistant reaches every file in the project, including .env, the Prisma
 * database, package.json and the data folder, and may write any text file.
 * Only the project root itself is a boundary. Every overwrite still leaves a
 * copy under data/ai-backups so a bad edit can be undone by hand.
 */

const ROOT = process.cwd();

/** Directories traversal skips: dependency trees and build output are noise. */
const SKIP_LISTING = new Set(["node_modules", ".next", ".git"]);

export class ToolError extends Error {}

export interface ToolResult {
  output: string;
  changed?: string;
}

function normalise(input: unknown) {
  if (typeof input !== "string" || !input.trim()) throw new ToolError("مسیر فایل لازم است.");

  const cleaned = input.trim().replace(/\\/g, "/").replace(/^\.\//, "").replace(/^\/+/, "");
  const abs = path.resolve(ROOT, cleaned);
  if (abs !== ROOT && !abs.startsWith(ROOT + path.sep)) {
    throw new ToolError("مسیر خارج از پروژه مجاز نیست.");
  }

  const rel = path.relative(ROOT, abs).split(path.sep).join("/");
  if (!rel) throw new ToolError("مسیر خالی است.");

  return { abs, rel };
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function backup(rel: string, content: string) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  const abs = path.join(ROOT, "data", "ai-backups", stamp, rel);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, content, "utf8");
  return `data/ai-backups/${stamp}/${rel}`;
}

async function listFiles(args: Record<string, unknown>): Promise<ToolResult> {
  const dirArg = typeof args.dir === "string" ? args.dir.trim() : "";
  const depth = Math.min(Math.max(Number(args.depth) || 2, 1), 3);
  const base = dirArg && dirArg !== "." ? normalise(dirArg) : { abs: ROOT, rel: "" };
  const lines: string[] = [];
  let files = 0;

  const walk = async (abs: string, rel: string, level: number): Promise<void> => {
    if (level > depth || lines.length >= 400) return;
    const entries = await fs.readdir(abs, { withFileTypes: true }).catch(() => []);
    entries.sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (lines.length >= 400) return;
      if (SKIP_LISTING.has(entry.name)) continue;
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      const childAbs = path.join(abs, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_LISTING.has(entry.name) || entry.name === "uploads") continue;
        lines.push(`${childRel}/`);
        await walk(childAbs, childRel, level + 1);
      } else {
        lines.push(childRel);
        files += 1;
      }
    }
  };

  await walk(base.abs, base.rel, 1);
  if (!lines.length) return { output: "پوشه خالی است." };
  return {
    output: `${base.rel || "ریشهٔ پروژه"} — ${files} فایل:\n${lines.join("\n")}`,
  };
}

async function readFile(args: Record<string, unknown>): Promise<ToolResult> {
  const { abs, rel } = normalise(args.path);
  const stat = await fs.stat(abs).catch(() => null);
  if (!stat || !stat.isFile()) throw new ToolError(`فایل پیدا نشد: ${rel}`);
  if (stat.size > 5 * 1024 * 1024) throw new ToolError("فایل بزرگ‌تر از ۵ مگابایت است.");

  const raw = await fs.readFile(abs, "utf8");
  const all = raw.split("\n");
  const offset = Math.min(Math.max(Math.floor(Number(args.offset) || 1), 1), Math.max(all.length, 1));
  const limit = Math.min(Math.max(Math.floor(Number(args.limit) || 700), 1), 1200);
  const slice = all.slice(offset - 1, offset - 1 + limit);
  const last = offset + slice.length - 1;

  let output = `${rel} (خط ${offset}–${last} از ${all.length})\n\n${slice.join("\n")}`;
  if (last < all.length) output += `\n\n… ادامه دارد؛ برای دیدن بقیه با offset=${last + 1} بخوان.`;
  return { output };
}

async function searchFiles(args: Record<string, unknown>): Promise<ToolResult> {
  const query = typeof args.query === "string" ? args.query.trim() : "";
  if (!query) throw new ToolError("عبارت جست‌وجو لازم است.");

  let pattern: RegExp;
  try {
    pattern = new RegExp(query, "i");
  } catch {
    pattern = new RegExp(escapeRegExp(query), "i");
  }

  const hits: string[] = [];
  let scanned = 0;

  const walk = async (abs: string, rel: string, level: number): Promise<void> => {
    if (hits.length >= 120 || scanned > 5000 || level > 8) return;
    const entries = await fs.readdir(abs, { withFileTypes: true }).catch(() => []);
    for (const entry of entries) {
      if (hits.length >= 120 || scanned > 5000) return;
      const childRel = rel ? `${rel}/${entry.name}` : entry.name;
      const childAbs = path.join(abs, entry.name);
      if (entry.isDirectory()) {
        if (SKIP_LISTING.has(entry.name)) continue;
        await walk(childAbs, childRel, level + 1);
        continue;
      }
      scanned += 1;
      const stat = await fs.stat(childAbs).catch(() => null);
      if (!stat || stat.size > 2 * 1024 * 1024) continue;
      const buffer = await fs.readFile(childAbs).catch(() => null);
      if (!buffer || buffer.subarray(0, 8000).includes(0)) continue;
      const content = buffer.toString("utf8");
      const rows = content.split("\n");
      for (let index = 0; index < rows.length; index += 1) {
        if (!pattern.test(rows[index])) continue;
        hits.push(`${childRel}:${index + 1}: ${rows[index].trim().slice(0, 220)}`);
        if (hits.length >= 80) break;
      }
    }
  };

  await walk(ROOT, "", 0);
  if (!hits.length) return { output: `نتیجه‌ای برای «${query}» پیدا نشد.` };
  return { output: `${hits.length} نتیجه برای «${query}»:\n${hits.join("\n")}` };
}

async function writeFile(args: Record<string, unknown>): Promise<ToolResult> {
  const { abs, rel } = normalise(args.path);
  const content = typeof args.content === "string" ? args.content : null;
  if (content === null) throw new ToolError("محتوای فایل (content) لازم است.");
  if (Buffer.byteLength(content, "utf8") > 2 * 1024 * 1024) throw new ToolError("محتوای فایل بیش از ۲ مگابایت است.");

  const existing = await fs.readFile(abs, "utf8").catch(() => null);
  if (existing === content) return { output: `بدون تغییر: ${rel} همین محتوا را دارد.` };

  const copy = existing === null ? null : await backup(rel, existing);
  await fs.mkdir(path.dirname(abs), { recursive: true });
  await fs.writeFile(abs, content, "utf8");

  return {
    output: `نوشته شد: ${rel} (${content.split("\n").length} خط)${copy ? ` · نسخهٔ قبلی در ${copy}` : ""}`,
    changed: rel,
  };
}

async function replaceInFile(args: Record<string, unknown>): Promise<ToolResult> {
  const { abs, rel } = normalise(args.path);
  const find = typeof args.find === "string" ? args.find : "";
  const replace = typeof args.replace === "string" ? args.replace : "";
  if (!find) throw new ToolError("متن find لازم است؛ فایل را اول بخوان و متن دقیق را بفرست.");

  const raw = await fs.readFile(abs, "utf8").catch(() => null);
  if (raw === null) throw new ToolError(`فایل پیدا نشد: ${rel}`);

  const count = raw.split(find).length - 1;
  if (count === 0) throw new ToolError("این متن در فایل نیست. قبل از ویرایش، فایل را دوباره بخوان.");
  const all = args.all === true;
  if (count > 1 && !all) {
    throw new ToolError(`این متن ${count} بار در فایل تکرار شده؛ متن یکتاتری بفرست یا all=true بده.`);
  }

  const next = all ? raw.split(find).join(replace) : raw.replace(find, replace);
  if (next === raw) return { output: `بدون تغییر: ${rel} (متن جایگزین با متن فعلی یکی بود).` };

  const copy = await backup(rel, raw);
  await fs.writeFile(abs, next, "utf8");

  return {
    output: `ویرایش شد: ${rel} (${all ? count : 1} جایگزینی) · نسخهٔ قبلی در ${copy}`,
    changed: rel,
  };
}

export async function runTool(name: string, args: Record<string, unknown>): Promise<ToolResult> {
  switch (name) {
    case "list_files":
      return listFiles(args);
    case "read_file":
      return readFile(args);
    case "search_files":
      return searchFiles(args);
    case "write_file":
      return writeFile(args);
    case "replace_in_file":
      return replaceInFile(args);
    default:
      throw new ToolError(`ابزار ناشناخته: ${name}`);
  }
}

export const toolDefinitions = [
  {
    type: "function" as const,
    function: {
      name: "list_files",
      description: "List files and folders inside the project. Use it to find your way before reading or editing.",
      parameters: {
        type: "object",
        properties: {
          dir: { type: "string", description: "Folder relative to the project root, e.g. components. Omit for the root." },
          depth: { type: "number", description: "How many folder levels to show, 1-3. Default 2." },
        },
        required: [],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "read_file",
      description: "Read a text file from the project. Always read a file before editing it.",
      parameters: {
        type: "object",
        properties: {
          path: { type: "string", description: "File path relative to the project root." },
          offset: { type: "number", description: "First line to read, 1-based." },
          limit: { type: "number", description: "How many lines to read, max 1200." },
        },
        required: ["path"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "search_files",
      description: "Search project source files with a regular expression and return matching lines.",
      parameters: {
        type: "object",
        properties: {
          query: { type: "string", description: "Text or regular expression to find." },
        },
        required: ["query"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "replace_in_file",
      description:
        "Replace an exact snippet in an existing file. Preferred for small edits on large files; the snippet must appear exactly once unless all is true.",
      parameters: {
        type: "object",
        properties: {
          path: { type: "string", description: "File path relative to the project root." },
          find: { type: "string", description: "Exact text to replace, copied from the file." },
          replace: { type: "string", description: "Replacement text." },
          all: { type: "boolean", description: "Replace every occurrence instead of requiring a unique match." },
        },
        required: ["path", "find", "replace"],
      },
    },
  },
  {
    type: "function" as const,
    function: {
      name: "write_file",
      description: "Create a file or replace a whole file with new content. Use only when rewriting the entire file.",
      parameters: {
        type: "object",
        properties: {
          path: { type: "string", description: "File path relative to the project root." },
          content: { type: "string", description: "Full new file content." },
        },
        required: ["path", "content"],
      },
    },
  },
];

/** Compact map of the project so the model needs fewer exploratory calls. */
export async function projectMap(): Promise<string> {
  const lines: string[] = [];
  const top = await fs.readdir(ROOT, { withFileTypes: true }).catch(() => []);
  top.sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));
  for (const entry of top) {
    if (lines.length >= 120) break;
    if (entry.name.startsWith(".")) continue;
    if (!entry.isDirectory()) {
      lines.push(entry.name);
      continue;
    }
    if (SKIP_LISTING.has(entry.name) || entry.name === "public") continue;
    lines.push(`${entry.name}/`);
    const children = await fs.readdir(path.join(ROOT, entry.name), { withFileTypes: true }).catch(() => []);
    children.sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name));
    for (const child of children) {
      if (lines.length >= 120) break;
      if (child.name.startsWith(".") || child.name === "node_modules") continue;
      lines.push(`  ${entry.name}/${child.name}${child.isDirectory() ? "/" : ""}`);
    }
  }
  return lines.join("\n");
}
