import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 8 * 1024 * 1024;

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif",
};

/** Stores a product photo in public/uploads and returns the URL to save. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "invalid_form", "Expected a multipart upload.");
  }

  const file = form.get("file");
  if (!(file instanceof File)) return fail(422, "file_required", "No file was uploaded.");

  const extension = extensions[file.type];
  if (!extension) return fail(415, "unsupported_type", "Use a JPEG, PNG, WebP, AVIF or GIF image.");
  if (file.size === 0) return fail(422, "empty_file", "The file is empty.");
  if (file.size > MAX_BYTES) return fail(413, "too_large", "Images must be 8 MB or smaller.");

  const bytes = Buffer.from(await file.arrayBuffer());
  // Files under public/ are frozen at build time by `next start`, so uploads
  // live in a data folder and are streamed by app/media/[file]/route.ts.
  const directory = path.join(process.cwd(), "data", "uploads");
  await mkdir(directory, { recursive: true });

  const name = `${Date.now().toString(36)}-${randomBytes(5).toString("hex")}.${extension}`;
  await writeFile(path.join(directory, name), bytes);

  return json({ url: `/media/${name}`, bytes: bytes.byteLength }, 201);
}
