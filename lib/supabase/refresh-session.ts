import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "./database.types";
import { supabaseConfig } from "./server";

/**
 * Runs in proxy.ts before every admin page. It renews the login session
 * when its token is about to expire, and writes the new cookies to both
 * the request (for the page) and the response (for the browser).
 *
 * Returns the response to send on, and whether anyone is signed in.
 * "Signed in" is only a first check: pages and actions still ask the
 * database whether the account is staff.
 */
export async function refreshSession(request: NextRequest) {
  const { url, key } = supabaseConfig();
  let response = NextResponse.next({ request });

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(toSet, headers) {
        for (const { name, value } of toSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of toSet) response.cookies.set(name, value, options);
        // Stops a CDN caching one person's session cookie for someone else.
        for (const [header, value] of Object.entries(headers)) response.headers.set(header, value);
      },
    },
  });

  const { data } = await supabase.auth.getClaims();
  return { response, signedIn: Boolean(data?.claims?.sub) };
}
