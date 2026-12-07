import { fail, isSameOrigin, json, readJson } from "@/lib/api";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { findProduct } from "@/lib/products";
import { rateLimit } from "@/lib/rate-limit";
import { firstIssue, reviewSchema } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authorName(name: string) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[1]?.slice(0, 1) ?? ""}.`;
}

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get("slug")?.trim();
  if (!slug) return fail(400, "missing_slug", "A product slug is required.");

  const user = await getCurrentUser();

  const reviews = await prisma.review.findMany({
    where: {
      productSlug: slug,
      OR: [{ status: "APPROVED" }, ...(user ? [{ userId: user.id }] : [])],
    },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: {
      id: true,
      userId: true,
      rating: true,
      title: true,
      body: true,
      status: true,
      verified: true,
      createdAt: true,
      user: { select: { name: true } },
    },
  });

  const approved = reviews.filter((review) => review.status === "APPROVED");
  const average = approved.length
    ? Math.round((approved.reduce((sum, review) => sum + review.rating, 0) / approved.length) * 10) / 10
    : 0;

  return json({
    reviews: reviews.map((review) => ({
      id: review.id,
      rating: review.rating,
      title: review.title,
      body: review.body,
      status: review.status,
      verified: review.verified,
      createdAt: review.createdAt,
      author: authorName(review.user.name),
      mine: user ? review.userId === user.id : false,
    })),
    summary: { count: approved.length, average },
    canReview: Boolean(user),
    signedIn: Boolean(user),
  });
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");

  const user = await getCurrentUser();
  if (!user) return fail(401, "unauthorized", "Sign in to leave a review.");

  const limit = rateLimit(`review:${user.id}`, 6, 60 * 60 * 1000);
  if (!limit.ok) {
    return fail(429, "rate_limited", "You have left several reviews recently.", {
      retryAfter: limit.retryAfterSeconds,
    });
  }

  const body = await readJson(request);
  if (!body) return fail(400, "invalid_input", "Expected a JSON object.");

  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    const { code, field } = firstIssue(parsed.error);
    return fail(422, code, "Please check the highlighted field.", { field });
  }

  const { slug, rating, title, body: text } = parsed.data;
  const product = await findProduct("fa", slug);
  if (!product) return fail(404, "unknown_product", "This product does not exist.");

  const existing = await prisma.review.findUnique({
    where: { productSlug_userId: { productSlug: slug, userId: user.id } },
    select: { id: true },
  });
  if (existing) return fail(409, "already_reviewed", "You have already reviewed this product.");

  const delivered = await prisma.orderItem.findFirst({
    where: {
      slug,
      order: { userId: user.id, status: "DELIVERED" },
    },
    select: { id: true },
  });

  const review = await prisma.review.create({
    data: {
      productSlug: slug,
      userId: user.id,
      rating,
      title,
      body: text,
      status: "PENDING",
      verified: Boolean(delivered),
    },
    select: { id: true, rating: true, title: true, body: true, status: true, verified: true, createdAt: true },
  });

  return json({ review: { ...review, author: authorName(user.name), mine: true, pending: true } }, 201);
}
