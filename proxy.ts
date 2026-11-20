import { NextResponse, type NextRequest } from "next/server";
import { refreshSession } from "@/lib/supabase/refresh-session";

/**
 * Admin pages only. Renews the login session before the page renders,
 * and sends anyone who is not signed in to the login page.
 *
 * This is a quick first check. The real one is requireStaff() in
 * lib/admin/auth.ts, which every admin page and action runs.
 */
export async function proxy(request: NextRequest) {
  const { response, signedIn } = await refreshSession(request);
  if (signedIn || request.nextUrl.pathname === "/admin/login") return response;

  const login = request.nextUrl.clone();
  login.pathname = "/admin/login";
  login.search = "";
  const redirect = NextResponse.redirect(login);
  // Keep any cookie changes, such as clearing an expired session.
  for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
  return redirect;
}

export const config = {
  matcher: "/admin/:path*",
};
