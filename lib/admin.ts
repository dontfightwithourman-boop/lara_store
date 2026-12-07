import { fail } from "@/lib/api";
import { getCurrentUser, isAdmin, type SessionUser } from "@/lib/auth";

type Guard = { user: SessionUser; response: null } | { user: null; response: Response };

/** Every admin endpoint goes through this: authenticated *and* an administrator. */
export async function adminGuard(): Promise<Guard> {
  const user = await getCurrentUser();
  if (!user) return { user: null, response: fail(401, "unauthorized", "Sign in first.") };
  if (!isAdmin(user)) return { user: null, response: fail(403, "forbidden", "Administrators only.") };
  return { user, response: null };
}
