import { redirect } from "next/navigation";
import { cache } from "react";
import { createSessionClient } from "@/lib/supabase/session";

/**
 * The admin panel's guard. Every admin page and server action calls this
 * first. It returns a database client that acts as the signed-in staff
 * member, or sends the visitor to the login page.
 *
 * Signed in but not in the `staff` table (for example, someone who made an
 * account some other way) counts as no access.
 *
 * Cached per request, so the layout and the page share one check.
 */
export const requireStaff = cache(async () => {
  const db = await createSessionClient();
  const { data } = await db.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) redirect("/admin/login");

  const { data: isStaff, error } = await db.rpc("is_staff");
  if (error) throw new Error(`Supabase: ${error.message}`);
  if (!isStaff) redirect("/admin/login?denied=1");

  return { db, userId: claims.sub, email: typeof claims.email === "string" ? claims.email : "" };
});

export type StaffSession = Awaited<ReturnType<typeof requireStaff>>;
