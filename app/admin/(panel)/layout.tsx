import { Suspense } from "react";
import { AdminSidebar, AdminTopBar, SignedInAs } from "@/components/admin/admin-nav";

/**
 * Admin shell: sidebar from 1024px, a top bar below that. The pages inside
 * check the login themselves (requireStaff), so this layout stays static.
 */
export default function AdminPanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <AdminSidebar
        signedInAs={
          <Suspense fallback={null}>
            <SignedInAs />
          </Suspense>
        }
      />
      <div className="min-w-0">
        <AdminTopBar />
        {children}
      </div>
    </div>
  );
}
