import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { pruneSessions, startSession, verifyPassword } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { rateLimit } from "@/lib/rate-limit";
import { firstIssue, loginSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const { field } = firstIssue(parsed.error);
    return fail(422, "invalid_input", "Please check the highlighted field.", { field });
  }

  const { email, password } = parsed.data;

  // Limit per address and per account so one bad actor cannot spray passwords.
  const byIp = rateLimit(`login-ip:${ip}`, 20, 15 * 60 * 1000);
  const byAccount = rateLimit(`login-account:${email}`, 8, 15 * 60 * 1000);
  if (!byIp.ok || !byAccount.ok) {
    return fail(429, "rate_limited", "Too many attempts. Please wait a few minutes.", {
      retryAfter: Math.max(byIp.retryAfterSeconds, byAccount.retryAfterSeconds),
    });
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true, phone: true, role: true, createdAt: true, passwordHash: true },
  });

  // Compare against a dummy hash when the account is missing so response time
  // does not reveal which emails exist.
  const hash = user?.passwordHash ?? "$2b$12$C6UzMDM.H6dfI/f/IKcEe.7Cq4Fq2s6x4X1XyJpB7Y6yJ0lK1j5Ue";
  const matches = await verifyPassword(password, hash);

  if (!user || !matches) {
    return fail(401, "invalid_credentials", "Email or password is incorrect.");
  }

  await pruneSessions();
  await startSession(user.id, { ip, userAgent: request.headers.get("user-agent") });

  return json({
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      createdAt: user.createdAt,
    },
  });
}
