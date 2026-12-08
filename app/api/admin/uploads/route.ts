import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json } from "@/lib/api";
import { rateLimit } from "@/lib/rate-limit";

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

/**
 * Reads the image type from the file's own bytes. The browser-supplied MIME
 * type is only a claim, so the extension and Content-Type we serve must match
 * what the file actually is.
 */
function sniffImageType(bytes: Buffer): string | null {
  const ascii = (start: number, end: number) => bytes.subarray(start, end).toString("ascii");
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }
  if (bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
    return "image/png";
  }
  if (bytes.length >= 6 && (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a")) return "image/gif";
  if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  if (bytes.length >= 12 && ascii(4, 8) === "ftyp" && ["avif", "avis"].includes(ascii(8, 12))) {
    return "image/avif";
  }
  return null;
}

/** Stores a product photo in public/uploads and returns the URL to save. */
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const limit = rateLimit(`upload:${guard.user.id}`, 40, 60 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many uploads. Please try again later.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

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
  if (sniffImageType(bytes) !== file.type) {
    return fail(415, "invalid_image", "The file contents do not match the declared image type.");
  }
  // Files under public/ are frozen at build time by `next start`, so uploads
  // live in a data folder and are streamed by app/media/[file]/route.ts.
  const directory = path.join(process.cwd(), "data", "uploads");
  await mkdir(directory, { recursive: true });

  const name = `${Date.now().toString(36)}-${randomBytes(5).toString("hex")}.${extension}`;
  await writeFile(path.join(directory, name), bytes);

  return json({ url: `/media/${name}`, bytes: bytes.byteLength }, 201);
}
