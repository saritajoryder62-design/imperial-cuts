"use server";

import { redirect } from "next/navigation";
import { loginSchema, type LoginState } from "@/lib/admin/schema";
import { createSessionClient } from "@/lib/supabase/session";

/**
 * Signs a staff member in with Supabase Auth (email + password) and opens
 * the dashboard. Accounts are made in the Supabase dashboard, and only
 * accounts listed in the `staff` table get in.
 */
export async function signIn(_previous: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  const email = typeof formData.get("email") === "string" ? String(formData.get("email")) : "";
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Enter your email and password.", email };

  const db = await createSessionClient();
  const { error } = await db.auth.signInWithPassword(parsed.data);
  if (error) {
    if (error.code === "invalid_credentials") {
      return { error: "That email and password don't match an admin account.", email };
    }
    if (error.status === 429 || error.code?.startsWith("over_")) {
      return { error: "Too many tries. Wait a few minutes, then try again.", email };
    }
    console.error("signInWithPassword failed:", error.code, error.message);
    return { error: "Couldn't sign in just now. Please try again.", email };
  }

  const { data: isStaff, error: staffError } = await db.rpc("is_staff");
  if (staffError || !isStaff) {
    await db.auth.signOut();
    if (staffError) console.error("is_staff failed:", staffError.code, staffError.message);
    return {
      error: staffError
        ? "Couldn't sign in just now. Please try again."
        : "This account doesn't have admin access yet. Ask the shop owner to add it.",
      email,
    };
  }

  // Outside any try block: redirect() works by throwing.
  redirect("/admin");
}
