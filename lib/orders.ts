import { newOrderNumber } from "@/lib/api";
import type { Prisma } from "@prisma/client";
import { invalidateProducts, listProducts, productFromRow } from "@/lib/products";
import { getSettings } from "@/lib/settings";
import type { Locale } from "@/lib/types";

export interface OrderLineInput {
  slug: string;
  variant?: string;
  qty: number;
}

export class OrderError extends Error {
  status: number;
  code: string;

  constructor(code: string, status = 422) {
    super(code);
    this.code = code;
    this.status = status;
  }
}

export const PAYMENT_METHODS = ["gateway", "snappay", "cod"] as const;
export const SHIPPING_METHODS = ["pishtaz", "tipax", "courier"] as const;

/**
 * Prices come from the server catalogue, never from the browser, so a tampered
 * cart cannot change what an order costs.
 */
export async function priceLines(
  lines: OrderLineInput[],
  locale: Locale = "fa",
  transaction?: Prisma.TransactionClient,
) {
  const otherLocale: Locale = locale === "fa" ? "en" : "fa";
  const rows = transaction
    ? await transaction.product.findMany({ where: { published: true, slug: { in: lines.map((line) => line.slug) } } })
    : null;
  const [catalogue, otherCatalogue, settings] = await Promise.all([
    rows ? rows.map((row) => productFromRow(row, locale)) : listProducts(locale),
    rows ? rows.map((row) => productFromRow(row, otherLocale)) : listProducts(otherLocale),
    getSettings(),
  ]);
  if (lines.length === 0 || lines.length > 20) throw new OrderError("invalid_input");
  const quantities = new Map<string, number>();

  const items = lines.map((line) => {
    if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 10) {
      throw new OrderError("invalid_input");
    }
    const product =
      catalogue.find((item) => item.slug === line.slug) ??
      otherCatalogue.find((item) => item.slug === line.slug);
    if (!product) throw new OrderError("unknown_product");
    if (product.stock <= 0) throw new OrderError("out_of_stock", 409);

    const qty = line.qty;
    const combinedQty = (quantities.get(product.slug) ?? 0) + qty;
    quantities.set(product.slug, combinedQty);
    if (combinedQty > product.stock) throw new OrderError("out_of_stock", 409);
    // Variant labels are translated, so a choice made in either storefront is
    // accepted instead of silently falling back to the first option.
    const other = otherCatalogue.find((item) => item.slug === line.slug) ?? product;
    const allowed = [...(product.variants ?? []), ...(other.variants ?? [])];
    const variant =
      line.variant && allowed.includes(line.variant) ? line.variant : product.variants?.[0];

    return {
      slug: product.slug,
      name: product.name,
      variant: variant ?? null,
      unitPrice: product.price,
      qty,
    };
  });

  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
  const shipping =
    subtotal >= settings.freeShippingThreshold || subtotal === 0 ? 0 : settings.shippingFee;

  // SQLite/Prisma Int columns cannot store totals above a signed 32-bit integer.
  if (subtotal + shipping > 2_147_483_647) throw new OrderError("order_total_limit");
  return { items, subtotal, shipping, total: subtotal + shipping };
}

export interface CreateOrderInput {
  items: OrderLineInput[];
  /** Client-generated key so a retried submit cannot place the same order twice. */
  idempotencyKey?: string;
  customer: {
    name: string;
    phone: string;
    email?: string;
    city: string;
    address: string;
    postalCode?: string;
    note?: string;
  };
  paymentMethod: string;
  shippingMethod: string;
  locale?: Locale;
}

const ORDER_SELECT = {
  id: true,
  number: true,
  status: true,
  subtotal: true,
  shipping: true,
  total: true,
  createdAt: true,
  items: { select: { slug: true, name: true, variant: true, unitPrice: true, qty: true } },
} as const;

const checkoutSettingKey = (key: string) => `checkout:${key}`;

/** The order a previous submit with the same idempotency key already created. */
async function orderForKey(
  prismaClient: typeof import("@/lib/db").prisma,
  key: string,
) {
  const record = await prismaClient.setting.findUnique({ where: { key: checkoutSettingKey(key) } });
  if (!record?.value) return null;
  return prismaClient.order.findUnique({ where: { id: record.value }, select: ORDER_SELECT });
}

export async function createOrder(
  prismaClient: typeof import("@/lib/db").prisma,
  input: CreateOrderInput,
  userId: string | null,
) {
  // Initialize the catalogue before opening the write transaction.
  await listProducts(input.locale ?? "fa");

  const idempotencyKey = input.idempotencyKey;
  if (idempotencyKey) {
    const previous = await orderForKey(prismaClient, idempotencyKey);
    if (previous) return previous;
  }

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const number = newOrderNumber();
    try {
      const order = await prismaClient.$transaction(async (transaction) => {
        const priced = await priceLines(input.items, input.locale ?? "fa", transaction);
        for (const item of priced.items) {
          const reserved = await transaction.product.updateMany({
            where: { slug: item.slug, published: true, stock: { gte: item.qty } },
            data: { stock: { decrement: item.qty } },
          });
          if (reserved.count !== 1) throw new OrderError("out_of_stock", 409);
        }
        const created = await transaction.order.create({
          data: {
            number,
            userId,
            customerName: input.customer.name,
            phone: input.customer.phone,
            email: input.customer.email || null,
            city: input.customer.city,
            address: input.customer.address,
            postalCode: input.customer.postalCode || null,
            note: input.customer.note || null,
            paymentMethod: input.paymentMethod,
            shippingMethod: input.shippingMethod,
            // Cash on delivery is collected on arrival, so it is not paid yet.
            status: "PENDING",
            subtotal: priced.subtotal,
            shipping: priced.shipping,
            total: priced.total,
            items: { create: priced.items },
          },
          select: ORDER_SELECT,
        });
        await transaction.setting.create({
          data: { key: `inventory:${created.id}`, value: "reserved" },
        });
        if (idempotencyKey) {
          // Committing this row is what claims the key, so a concurrent retry
          // rolls back instead of creating a second order.
          await transaction.setting.create({
            data: { key: checkoutSettingKey(idempotencyKey), value: created.id },
          });
        }
        return created;
      });
      invalidateProducts();
      return order;
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code === "P2002" && idempotencyKey) {
        // Another request claimed this key first: answer with its order.
        const previous = await orderForKey(prismaClient, idempotencyKey);
        if (previous) return previous;
      }
      if (code !== "P2002" || attempt === 3) throw error;
    }
  }

  throw new OrderError("order_failed", 500);
}
