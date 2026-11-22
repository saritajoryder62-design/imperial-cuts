import { Suspense } from "react";
import { PageViewTracker } from "@/components/page-view-tracker";
import { SimpleHeader } from "@/components/site-header";
import { WalkInBanner } from "@/components/walk-in-banner";

/** Inner pages (booking, events, opportunities): wordmark and "Back to site". */
export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <WalkInBanner />
      <SimpleHeader />
      {children}
      <Suspense fallback={null}>
        <PageViewTracker />
      </Suspense>
    </>
  );
}
