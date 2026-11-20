import type { Metadata } from "next";
import { Suspense } from "react";
import { Dashboard } from "@/components/admin/dashboard";
import { requireStaff } from "@/lib/admin/auth";
import { loadDashboard } from "@/lib/admin/dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default function AdminDashboardPage({ searchParams }: PageProps<"/admin">) {
  return (
    <main className="px-5 pt-8 pb-20 md:px-8 lg:px-12 lg:pt-10">
      <Suspense fallback={<DashboardSkeleton />}>
        <DashboardLoader searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

/** Runs per request, after the login check. */
async function DashboardLoader({ searchParams }: Pick<PageProps<"/admin">, "searchParams">) {
  const [session, params] = await Promise.all([requireStaff(), searchParams]);
  const data = await loadDashboard(session, params, new Date());
  return <Dashboard data={data} />;
}

function DashboardSkeleton() {
  return (
    <div aria-hidden="true" className="flex flex-col gap-8 motion-safe:animate-pulse">
      <div className="flex flex-col gap-2">
        <div className="h-4 w-48 rounded bg-surface-2" />
        <div className="h-11 w-72 rounded bg-surface-2" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-28 rounded-2xl border border-border bg-surface" />
        ))}
      </div>
      <div className="h-96 max-w-160 rounded-2xl border border-border bg-surface" />
    </div>
  );
}
