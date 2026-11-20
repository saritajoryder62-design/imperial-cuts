import Link from "next/link";
import { MainNav } from "@/components/main-nav";
import { Wordmark } from "@/components/wordmark";

/** Sticky header for the home page. */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-divider bg-black/85">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-3 px-5 py-3.5 md:gap-6 md:px-8">
        <Wordmark />
        <MainNav />
        <Link href="/book" className="btn btn-primary ml-auto gap-0 px-4 text-[13px] tracking-[0.06em] md:ml-0 md:px-[22px] md:text-sm">
          Book<span className="hidden min-[420px]:inline">&nbsp;Online</span>
        </Link>
      </div>
    </header>
  );
}

/** Plain header for the inner pages: wordmark and a link back. */
export function SimpleHeader() {
  return (
    <header className="border-b border-divider">
      <div className="mx-auto flex max-w-[1240px] items-center justify-between gap-6 px-5 py-[18px] md:px-8">
        <Wordmark />
        <Link href="/" className="link-gold flex min-h-11 items-center text-sm font-semibold tracking-[0.08em] uppercase">
          <span aria-hidden="true">←&nbsp;</span>Back to site
        </Link>
      </div>
    </header>
  );
}
