import { adminGuard } from "@/lib/admin";
import { json } from "@/lib/api";
import { getAdminStats } from "@/lib/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const guard = await adminGuard();
  if (guard.response) return guard.response;

  // Persian readers see Hijri Shamsi months, English readers Gregorian ones.
  const calendar = new URL(request.url).searchParams.get("calendar") === "jalali" ? "jalali" : "gregory";
  const stats = await getAdminStats(calendar);
  return json(stats);
}
