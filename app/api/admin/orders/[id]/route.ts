import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { orderStatusSchema } from "@/lib/validation";
import { OrderError } from "@/lib/orders";
import { invalidateProducts } from "@/lib/products";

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

  try {
    const order = await prisma.$transaction(async (transaction) => {
      const existing = await transaction.order.findUnique({ where: { id }, include: { items: true } });
      if (!existing) throw new OrderError("not_found", 404);
      const key = `inventory:${id}`;
      const reservation = await transaction.setting.findUnique({ where: { key } });
      if (reservation?.value === "reserved" && parsed.data === "CANCELLED") {
        for (const item of existing.items) {
          await transaction.product.updateMany({
            where: { slug: item.slug },
            data: { stock: { increment: item.qty } },
          });
        }
        await transaction.setting.update({ where: { key }, data: { value: "released" } });
      } else if (reservation?.value === "released" && parsed.data !== "CANCELLED") {
        for (const item of existing.items) {
          const reserved = await transaction.product.updateMany({
            where: { slug: item.slug, stock: { gte: item.qty } },
            data: { stock: { decrement: item.qty } },
          });
          if (reserved.count !== 1) throw new OrderError("out_of_stock", 409);
        }
        await transaction.setting.update({ where: { key }, data: { value: "reserved" } });
      }
      return transaction.order.update({
        where: { id },
        data: { status: parsed.data },
        select: { id: true, number: true, status: true, updatedAt: true },
      });
    });
    invalidateProducts();
    return json({ order });
  } catch (error) {
    if (error instanceof OrderError) return fail(error.status, error.code, "Order status could not be changed.");
    console.error("order_update_failed", error);
    return fail(500, "order_failed", "Order status could not be changed.");
  }
}
