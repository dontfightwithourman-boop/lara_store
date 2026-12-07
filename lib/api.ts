import { createHash, randomBytes } from "node:crypto";
import type { NextRequest } from "next/server";

export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "cache-control": "no-store" },
  });
}

export function fail(status: number, code: string, message: string, extra?: Record<string, unknown>) {
  return json({ error: code, message, ...extra }, status);
}

/** Best-effort client address for rate limiting and session metadata. */
export function clientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return request.headers.get("x-real-ip") || "local";
}

/**
 * Rejects cross-site writes. Browsers send Origin on unsafe requests; we also
 * check Sec-Fetch-Site when present. Cookie-authenticated mutations must come
 * from this site's own pages.
 */
export function isSameOrigin(request: Request) {
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return false;

  const origin = request.headers.get("origin");
  if (!origin) return true;

  try {
    const originHost = new URL(origin).host;
    const host = request.headers.get("host") ?? new URL(request.url).host;
    return originHost === host;
  } catch {
    return false;
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) return null;
    return body as Record<string, unknown>;
  } catch {
    return null;
  }
}

const orderNumberAlphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** Human-friendly, hard-to-guess order number: LR-8F3K2Q. */
export function newOrderNumber() {
  const bytes = randomBytes(6);
  let suffix = "";
  for (const byte of bytes) suffix += orderNumberAlphabet[byte % orderNumberAlphabet.length];
  return `LR-${suffix}`;
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

export type RouteContext = { params: Promise<Record<string, string>> };

export function noStoreHeaders() {
  return { "cache-control": "no-store" };
}

/** Narrowing helper so handlers can read a NextRequest-ish object. */
export function requestUrl(request: NextRequest | Request) {
  return new URL(request.url);
}
