import { adminGuard } from "@/lib/admin";
import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { ProductError, deleteProduct, updateProduct, type ProductInput } from "@/lib/products";
import { firstIssue, productInputSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function PATCH(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const { slug } = await context.params;
  const body = await readJson(request);
  const parsed = productInputSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the highlighted field.", { field });
  }

  try {
    const product = await updateProduct(slug, parsed.data as ProductInput);
    return json({ product });
  } catch (error) {
    if (error instanceof ProductError && error.code === "not_found") {
      return fail(404, "not_found", "No such product.");
    }
    if ((error as { code?: string }).code === "P2002") {
      return fail(409, "slug_taken", "Another product already uses this slug.", { field: "slug" });
    }
    throw error;
  }
}

export async function DELETE(request: Request, context: { params: Promise<{ slug: string }> }) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const { slug } = await context.params;

  try {
    await deleteProduct(slug);
    return json({ ok: true });
  } catch (error) {
    if (error instanceof ProductError && error.code === "not_found") {
      return fail(404, "not_found", "No such product.");
    }
    throw error;
  }
}
