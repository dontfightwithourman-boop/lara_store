import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { ProductError, createProduct, listAdminProducts, type ProductInput } from "@/lib/products";
import { firstIssue, productInputSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const guard = await adminGuard();
  if (guard.response) return guard.response;

  return json({ products: await listAdminProducts() });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const body = await readJson(request);
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the highlighted field.", { field });
  }

  try {
    const product = await createProduct(parsed.data as ProductInput);
    return json({ product }, 201);
  } catch (error) {
    if (error instanceof ProductError && error.code === "slug_taken") {
      return fail(409, "slug_taken", "Another product already uses this slug.", { field: "slug" });
    }
    throw error;
  }
}
