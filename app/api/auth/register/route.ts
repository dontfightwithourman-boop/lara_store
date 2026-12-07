import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { hashPassword, startSession } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { firstIssue, registerSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const limit = rateLimit(`register:${ip}`, 6, 60 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many accounts created from this address.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the highlighted field.", { field });
  }

  const { name, email, password } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (existing) return fail(409, "email_taken", "An account already uses this email.");

  const user = await prisma.user.create({
    data: { name, email, passwordHash: await hashPassword(password), role: "USER" },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true },
  });

  await startSession(user.id, {
    ip,
    userAgent: request.headers.get("user-agent"),
  });

  return json({ user }, 201);
}
