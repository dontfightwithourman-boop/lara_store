import { fail, isSameOrigin, json } from "@/lib/api";
import { endSession } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return fail(403, "forbidden_origin", "Cross-site request rejected.");
  await endSession();
  return json({ ok: true });
}
