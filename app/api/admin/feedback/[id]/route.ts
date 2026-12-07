import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const { id } = await context.params;
  const body = await readJson(request);
  const status = body?.status === "HANDLED" ? "HANDLED" : body?.status === "NEW" ? "NEW" : null;
  if (!status) return fail(422, "invalid_status", "Status must be NEW or HANDLED.");

  const exists = await prisma.feedback.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return fail(404, "not_found", "No such message.");

  const message = await prisma.feedback.update({
    where: { id },
    data: { status },
    select: { id: true, status: true },
  });

  return json({ message });
}
