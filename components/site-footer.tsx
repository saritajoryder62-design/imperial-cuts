import { cacheLife } from "next/cache";
import Link from "next/link";
import { FacebookBadge } from "@/components/icons";
import { site, standards } from "@/lib/site";

const explore = [
  { href: "/#services", label: "Services" },
  { href: "/#work", label: "Our Work" },
  { href: "/#barbers", label: "Barbers" },
  { href: "/#location", label: "Location" },
  { href: "/#about", label: "About Us" },
  { href: "/book", label: "Book Online" },
  { href: "/events", label: "Events" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/contact", label: "Contact" },
];

/** Reads the clock once a day, so the page itself can stay static. */
async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}

function ColumnTitle({ children }: { children: React.ReactNode }) {
  return <h2 className="mb-1 text-[15px] font-semibold text-text">{children}</h2>;
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-bg">
      <div className="mx-auto grid max-w-310 gap-10 px-5 pt-16 pb-10 text-[15px] md:grid-cols-[2fr_1fr_1fr_1.4fr] md:gap-12 md:px-8">
        <div>
          <p className="display mb-3 text-[26px] text-text">{site.name}</p>
          <p className="max-w-80 text-text-subtle">Te Puke&apos;s barbershop for sharp cuts and clean fades.</p>
          <p className="mt-5 text-text-subtle">
            Got a question?{" "}
            <Link href="/contact" className="link-gold font-semibold">
              Contact us
            </Link>
          </p>
        </div>

        <nav aria-label="Explore" className="flex flex-col gap-2.5">
          <ColumnTitle>Explore</ColumnTitle>
          <ul className="flex flex-col gap-2.5">
            {explore.map((link) => (
              <li key={link.href}>
                {link.href.startsWith("/#") ? (
                  <a href={link.href} className="link-gold">
                    {link.label}
                  </a>
                ) : (
                  <Link href={link.href} className="link-gold">
                    {link.label}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex flex-col gap-2.5">
          <ColumnTitle>Follow</ColumnTitle>
          <a
            href={site.facebookUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="link-gold inline-flex min-h-11 items-center gap-2.5"
          >
            <FacebookBadge />
            Facebook<span className="sr-only"> (opens in a new tab)</span>
          </a>
          <p className="text-text-subtle">Cash &amp; EFTPOS in shop</p>
        </div>

        <div className="flex flex-col gap-2.5">
          <ColumnTitle>Standards &amp; Awards</ColumnTitle>
          <ul className="flex flex-col gap-2.5 text-text-subtle">
            {standards.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
          {/* Plain fragment link: the browser opens the <details> it points into. */}
          <a href="#cancellation-policy" className="link-gold">
            Cancellation policy
          </a>
        </div>
      </div>

      <div className="mx-auto max-w-310 border-t border-divider px-5 py-6 text-[13px] text-text-faint md:px-8">
        © <CurrentYear /> {site.name}, Te Puke. All rights reserved. ·{" "}
        <Link href="/admin/login" className="underline-offset-4 hover:text-text-muted hover:underline">
          Admin login
        </Link>
      </div>
    </footer>
  );
}
