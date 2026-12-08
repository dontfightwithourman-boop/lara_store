import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(3)
  .max(160)
  .email()
  .transform((value) => value.toLowerCase());

/** bcrypt only hashes the first 72 bytes, so the limit is enforced here too. */
export const passwordSchema = z
  .string()
  .min(8, "password_short")
  .max(72, "password_long")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "password_long")
  .regex(/[A-Za-z]/, "password_letter")
  .regex(/[0-9]/, "password_digit");

/** Persian and Arabic-Indic digits are what a Persian keyboard produces. */
function toAsciiDigits(value: string) {
  return value.replace(/[\u06f0-\u06f9\u0660-\u0669]/g, (digit) => {
    const code = digit.charCodeAt(0);
    return String(code >= 0x06f0 ? code - 0x06f0 : code - 0x0660);
  });
}

export const nameSchema = z.string().trim().min(2).max(60);

export const phoneSchema = z
  .string()
  .trim()
  .transform((value) =>
    toAsciiDigits(value)
      .replace(/[\s()-]/g, "")
      .replace(/^\+98/, "0")
      .replace(/^0098/, "0")
      .replace(/^98(?=9\d{9}$)/, "0"),
  )
  .refine((value) => /^09\d{9}$/.test(value), "phone_invalid");

export const registerSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
});

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1).max(72),
});

export const orderItemSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  variant: z.string().trim().max(80).optional(),
  qty: z.number().int().min(1).max(10),
});

/** Client-generated anti-duplicate key; opaque, so only the shape is checked. */
export const idempotencyKeySchema = z
  .string()
  .trim()
  .min(16)
  .max(64)
  .regex(/^[A-Za-z0-9._-]+$/, "invalid_input");

export const orderSchema = z.object({
  items: z.array(orderItemSchema).min(1).max(20),
  idempotencyKey: idempotencyKeySchema.optional(),
  customer: z.object({
    name: z.string().trim().min(2).max(80),
    phone: phoneSchema,
    email: emailSchema.optional().or(z.literal("")),
    city: z.string().trim().min(2).max(60),
    address: z.string().trim().min(10).max(400),
    postalCode: z
      .string()
      .trim()
      .transform(toAsciiDigits)
      .refine((value) => value === "" || /^\d{10}$/.test(value), "postal_invalid")
      .optional(),
    note: z.string().trim().max(500).optional().or(z.literal("")),
  }),
  paymentMethod: z.enum(["gateway", "snappay", "cod"]),
  shippingMethod: z.enum(["pishtaz", "tipax", "courier"]),
  locale: z.enum(["fa", "en"]).optional(),
});

export const reviewSchema = z.object({
  slug: z.string().trim().min(1).max(120),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3).max(80),
  body: z.string().trim().min(20).max(1500),
});

export const feedbackSchema = z.object({
  name: z.string().trim().min(2).max(80),
  contact: z.string().trim().min(5).max(160),
  topic: z.string().trim().min(2).max(60),
  orderNumber: z.string().trim().max(40).optional().or(z.literal("")),
  message: z.string().trim().min(10).max(1500),
});

export const orderStatusSchema = z.enum([
  "PENDING",
  "PAID",
  "PACKING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
]);

export const reviewStatusSchema = z.enum(["APPROVED", "REJECTED", "PENDING"]);

const textList = (max: number, count: number) =>
  z
    .array(z.string().trim().max(max))
    .max(count)
    .default([])
    .transform((list) => list.map((value) => value.trim()).filter(Boolean));

const specGroupSchema = z.object({
  group: z.string().trim().max(120),
  rows: z.array(z.tuple([z.string().trim().max(120), z.string().trim().max(240)])).max(40),
});

const productCopySchema = z.object({
  name: z.string().trim().min(1, "name_required").max(160),
  kind: z.string().trim().max(120).default(""),
  tagline: z.string().trim().max(300).default(""),
  blurb: z.string().trim().max(800).default(""),
  badge: z.string().trim().max(60).default(""),
  description: textList(3000, 12),
  highlights: textList(300, 20),
  specs: z
    .array(specGroupSchema)
    .max(12)
    .default([])
    .transform((groups) =>
      groups
        .map((group) => ({
          group: group.group.trim(),
          rows: group.rows.filter(([label, value]) => label.trim() || value.trim()),
        }))
        .filter((group) => group.group || group.rows.length > 0),
    ),
  inTheBox: textList(300, 20),
  variantLabel: z.string().trim().max(80).default(""),
});

/** Everything the dashboard can write about a product, in both languages. */
export const productInputSchema = z.object({
  slug: z
    .string()
    .trim()
    .min(2)
    .max(120)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slug_invalid"),
  category: z.enum(["core-performance", "desk-setup", "comfort-ergonomics", "bundles"]),
  price: z.number().int().min(0).max(2_000_000_000),
  compareAt: z.number().int().min(0).max(2_000_000_000).nullable().optional(),
  stock: z.number().int().min(0).max(100000),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  images: textList(500, 8),
  tags: textList(60, 20),
  pairsWith: textList(120, 10),
  variants: textList(80, 12),
  fa: productCopySchema,
  en: productCopySchema,
});

export const settingsSchema = z.object({
  freeShippingThreshold: z.number().int().min(0).max(1_000_000_000),
  shippingFee: z.number().int().min(0).max(100_000_000),
  announcementFa: z.string().trim().max(240).default(""),
  announcementEn: z.string().trim().max(240).default(""),
  supportEmail: z.string().trim().max(120).default(""),
  supportPhone: z.string().trim().max(40).default(""),
  storeOpen: z.boolean().default(true),
});

/** Only our own snake_case codes reach the client, never zod's raw wording. */
const ERROR_CODE = /^[a-z][a-z0-9_]{2,40}$/;

export function firstIssue(error: z.ZodError): { code: string; field?: string } {
  const issue = error.issues[0];
  const field = issue?.path?.join(".") || undefined;
  const code = issue?.message && ERROR_CODE.test(issue.message) ? issue.message : "invalid_input";
  return { code, field };
}
