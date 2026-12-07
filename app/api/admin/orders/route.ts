import { adminGuard } from "@/lib/admin";
import { json } from "@/lib/api";
import { prisma } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const STATUSES = ["PENDING", "PAID", "PACKING", "SHIPPED", "DELIVERED", "CANCELLED"];

export async function GET(request: Request) {
  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const status = new URL(request.url).searchParams.get("status");
  const filter = status && STATUSES.includes(status) ? status : undefined;

  const orders = await prisma.order.findMany({
    where: filter ? { status: filter } : undefined,
    orderBy: { createdAt: "desc" },
    take: 100,
    select: {
      id: true,
      number: true,
      customerName: true,
      phone: true,
      email: true,
      city: true,
      address: true,
      postalCode: true,
      note: true,
      status: true,
      paymentMethod: true,
      shippingMethod: true,
      subtotal: true,
      shipping: true,
      total: true,
      createdAt: true,
      items: { select: { slug: true, name: true, variant: true, unitPrice: true, qty: true } },
    },
  });

  return json({ orders, statuses: STATUSES });
}
