import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

/** Project URL and publishable key from .env.local. */
export function supabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    throw new Error(
      "Supabase is not configured: set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local",
    );
  }
  return { url, key };
}

/**
 * Supabase client for public data on the server: menus, opening hours,
 * free times and new bookings. It uses the publishable key, so the
 * database's row-level security decides what it can see. Bookings go
 * through the `create_booking` database function, never a direct insert.
 */
export function createPublicClient() {
  const { url, key } = supabaseConfig();
  return createClient<Database>(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
