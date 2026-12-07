import { adminGuard } from "@/lib/admin";
import { json } from "@/lib/api";
import { prisma } from "@/lib/db";
import { listProducts } from "@/lib/products";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const guard = await adminGuard();
  if (guard.response) return guard.response;

  const status = new URL(request.url).searchParams.get("status");
  const filter = status === "PENDING" || status === "APPROVED" || status === "REJECTED" ? status : undefined;

  const reviews = await prisma.review.findMany({
    where: filter ? { status: filter } : undefined,
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100,
    select: {
      id: true,
      productSlug: true,
      rating: true,
      title: true,
      body: true,
      status: true,
      verified: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
    },
  });

  const catalogue = await listProducts("fa", { includeUnpublished: true });
  const names = new Map(catalogue.map((product) => [product.slug, product.name]));

  return json({
    reviews: reviews.map((review) => ({
      ...review,
      productName: names.get(review.productSlug) ?? review.productSlug,
    })),
  });
}
