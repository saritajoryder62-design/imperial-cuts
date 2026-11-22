import { Suspense } from "react";
import { PageViewTracker } from "@/components/page-view-tracker";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WalkInBanner } from "@/components/walk-in-banner";

/** Home page shell: sticky header with full navigation, and the footer. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <WalkInBanner />
      <SiteHeader />
      {children}
      <SiteFooter />
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
    </>
  );
}
