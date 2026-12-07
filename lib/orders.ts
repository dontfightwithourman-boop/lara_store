import { newOrderNumber } from "@/lib/api";
import { listProducts } from "@/lib/products";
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
export async function priceLines(lines: OrderLineInput[], locale: Locale = "fa") {
  const otherLocale: Locale = locale === "fa" ? "en" : "fa";
  const [catalogue, otherCatalogue, settings] = await Promise.all([
    listProducts(locale),
    listProducts(otherLocale),
    getSettings(),
  ]);

  const items = lines.map((line) => {
    const product =
      catalogue.find((item) => item.slug === line.slug) ??
      otherCatalogue.find((item) => item.slug === line.slug);
    if (!product) throw new OrderError("unknown_product");
    if (product.stock <= 0) throw new OrderError("out_of_stock", 409);

    const qty = Math.min(Math.max(Math.trunc(line.qty), 1), 10);
    if (qty > product.stock) throw new OrderError("out_of_stock", 409);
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

  return { items, subtotal, shipping, total: subtotal + shipping };
}

export interface CreateOrderInput {
  items: OrderLineInput[];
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

export async function createOrder(
  prismaClient: typeof import("@/lib/db").prisma,
  input: CreateOrderInput,
  userId: string | null,
) {
  const priced = await priceLines(input.items, input.locale ?? "fa");

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const number = newOrderNumber();
    try {
      return await prismaClient.order.create({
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
        select: {
          id: true,
          number: true,
          status: true,
          subtotal: true,
          shipping: true,
          total: true,
          createdAt: true,
          items: { select: { slug: true, name: true, variant: true, unitPrice: true, qty: true } },
        },
      });
    } catch (error) {
      const code = (error as { code?: string }).code;
      if (code !== "P2002" || attempt === 3) throw error;
    }
  }

  throw new OrderError("order_failed", 500);
}
