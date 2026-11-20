import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { supabaseConfig } from "./server";

/**
 * Supabase client that acts as the signed-in admin, for admin pages and
 * server actions. The login session lives in cookies, and the database's
 * row-level security only shows bookings to accounts in the `staff` table.
 *
 * Make a new client for every request; never share one.
 */
export async function createSessionClient() {
  const { url, key } = supabaseConfig();
  const cookieStore = await cookies();
  return createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll(toSet) {
        try {
          for (const { name, value, options } of toSet) cookieStore.set(name, value, options);
        } catch {
          // Pages can't write cookies, only server actions can.
          // proxy.ts renews the session before each admin page instead.
        }
      },
    },
  });
}
