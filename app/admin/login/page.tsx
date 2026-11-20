import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/login-form";
import { Wordmark } from "@/components/wordmark";
import { createSessionClient } from "@/lib/supabase/session";

export const metadata: Metadata = {
  title: "Admin login",
};

export default function AdminLoginPage({ searchParams }: PageProps<"/admin/login">) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-5 py-16">
      <div className="w-full max-w-105">
        <div className="mb-10 flex justify-center">
          <Wordmark />
        </div>

        <div className="rounded-2xl border border-border bg-surface p-7 md:p-10">
          <p className="eyebrow mb-2">Staff only</p>
          <h1 className="display mb-2 text-[36px] text-white md:text-[40px]">
            Admin <span className="text-gold">login</span>
          </h1>
          <p className="mb-8 text-[15px] text-text-subtle">Bookings, the calendar and closing off time.</p>

          <Suspense fallback={null}>
            <LoginNotice searchParams={searchParams} />
          </Suspense>
          <LoginForm />

          <p className="mt-6 text-[13px] text-text-faint">
            Forgot your password? Contact your site developer to reset it.
          </p>
        </div>

        <p className="mt-8 text-center">
          <Link href="/" className="link-gold inline-flex min-h-11 items-center text-sm font-semibold tracking-[0.08em] uppercase">
            <span aria-hidden="true">←&nbsp;</span>Back to site
          </Link>
        </p>
      </div>
    </main>
  );
}

/**
 * Sends a signed-in staff member straight to the dashboard, and explains
 * why someone was sent back here without access.
 */
async function LoginNotice({ searchParams }: Pick<PageProps<"/admin/login">, "searchParams">) {
  const db = await createSessionClient();
  const { data } = await db.auth.getClaims();
  if (data?.claims?.sub) {
    const { data: isStaff } = await db.rpc("is_staff");
    if (isStaff) redirect("/admin");
  }

  const { denied } = await searchParams;
  if (denied !== "1" || !data?.claims?.sub) return null;
  return (
    <p role="alert" className="mb-6 rounded-xl border border-danger/50 p-3.5 text-sm text-danger">
      This account doesn&apos;t have admin access yet. Sign in with a staff account, or ask the shop owner to add yours.
    </p>
  );
}
