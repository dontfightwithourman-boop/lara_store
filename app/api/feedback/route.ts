import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { feedbackSchema, firstIssue } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const limit = rateLimit(`feedback:${ip}`, 5, 60 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Several messages were sent recently. Please try later.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = feedbackSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the highlighted field.", { field });
  }

  const message = await prisma.feedback.create({
    data: {
      name: parsed.data.name,
      contact: parsed.data.contact,
      topic: parsed.data.topic,
      orderNumber: parsed.data.orderNumber || null,
      message: parsed.data.message,
      status: "NEW",
    },
    select: { id: true, createdAt: true },
  });

  return json({ ok: true, id: message.id }, 201);
}
