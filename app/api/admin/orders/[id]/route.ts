import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { orderStatusSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const { id } = await context.params;
  const body = await readJson(request);
  const parsed = orderStatusSchema.safeParse(body?.status);
  if (!parsed.success) return fail(422, "invalid_status", "Unknown order status.");

  const exists = await prisma.order.findUnique({ where: { id }, select: { id: true } });
  if (!exists) return fail(404, "not_found", "No such order.");

  const order = await prisma.order.update({
    where: { id },
    data: { status: parsed.data },
    select: { id: true, number: true, status: true, updatedAt: true },
  });

  return json({ order });
}
