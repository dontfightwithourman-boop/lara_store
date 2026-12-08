import { clientIp, fail, isSameOrigin, json, readJson } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { OrderError, createOrder } from "@/lib/orders";
import { rateLimit } from "@/lib/rate-limit";
import { getSettings } from "@/lib/settings";
import { firstIssue, orderSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const ip = clientIp(request);
  const limit = rateLimit(`order:${ip}`, 12, 60 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "Too many orders from this address.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = orderSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the highlighted field.", { field });
  }

  const settings = await getSettings();
  if (!settings.storeOpen) {
    return fail(503, "store_closed", "The store is not taking new orders right now.");
  }

  const user = await getCurrentUser();

  try {
    const order = await createOrder(
      prisma,
      {
        items: parsed.data.items,
        idempotencyKey: parsed.data.idempotencyKey,
        customer: parsed.data.customer,
        paymentMethod: parsed.data.paymentMethod,
        shippingMethod: parsed.data.shippingMethod,
        locale: parsed.data.locale,
      },
      user?.id ?? null,
    );
    return json({ order }, 201);
  } catch (error) {
    if (error instanceof OrderError) {
      return fail(error.status, error.code, "This order could not be placed.");
    }
    console.error("order_create_failed", error);
    return fail(500, "order_failed", "This order could not be placed.");
  }
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user) return fail(401, "unauthorized", "Sign in to see your orders.");

  const orders = await prisma.order.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      number: true,
      status: true,
      total: true,
      subtotal: true,
      shipping: true,
      createdAt: true,
      paymentMethod: true,
      shippingMethod: true,
      city: true,
      address: true,
      postalCode: true,
      note: true,
      items: { select: { slug: true, name: true, variant: true, unitPrice: true, qty: true } },
    },
  });

  return json({ orders });
}
