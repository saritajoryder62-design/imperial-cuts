import { SimpleHeader } from "@/components/site-header";

/** Inner pages (booking, events, opportunities): wordmark and "Back to site". */
export default function PagesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SimpleHeader />
      {children}
    </>
  );
}
