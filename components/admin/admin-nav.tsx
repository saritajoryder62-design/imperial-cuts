import Link from "next/link";
import type { ReactNode } from "react";
import { signOut } from "@/app/admin/actions";
import { Wordmark } from "@/components/wordmark";
import { requireStaff } from "@/lib/admin/auth";

const sections = [
  { href: "/admin#today", label: "Today" },
  { href: "/admin#calendar", label: "Calendar" },
  { href: "/admin#block", label: "Close off time" },
];

// Shown so staff know they are coming. TODO(admin): build these pages.
const comingSoon = ["Services & prices", "Hours", "Clients"];

function AdminWordmark() {
  return <Wordmark href="/admin" label="Imperial Barbers admin – dashboard" small />;
}

function SignOutButton({ className = "" }: { className?: string }) {
  return (
    <form action={signOut}>
      <button
        type="submit"
        className={`flex min-h-11 items-center rounded-[10px] text-left text-text-muted transition-colors hover:text-text ${className}`}
      >
        Sign out
      </button>
    </form>
  );
}

/** Wide screens: fixed sidebar, as in the approved admin design. */
export function AdminSidebar({ signedInAs }: { signedInAs: ReactNode }) {
  return (
    <nav
      aria-label="Admin"
      className="sticky top-0 hidden h-dvh flex-col gap-1.5 overflow-y-auto border-r border-divider px-6 py-7 text-[15px] font-medium lg:flex"
    >
      <div className="mb-7">
        <AdminWordmark />
      </div>

      {sections.map((item, index) => (
        <a
          key={item.href}
          href={item.href}
          className={`flex min-h-11 items-center rounded-[10px] px-3.5 transition-colors ${
            index === 0 ? "bg-surface-gold text-gold" : "text-text-muted hover:text-text"
          }`}
        >
          {item.label}
        </a>
      ))}

      <ul aria-label="Coming soon" className="mt-1 flex flex-col gap-1.5">
        {comingSoon.map((label) => (
          <li key={label} className="flex min-h-11 items-center justify-between gap-2 px-3.5 text-text-faint">
            {label}
            <span className="rounded-full border border-border px-2 py-0.5 text-[11px] tracking-[0.08em] uppercase">
              Soon
            </span>
          </li>
        ))}
      </ul>

      <div className="flex-1" />

      {signedInAs}
      <a
        href="/"
        target="_blank"
        rel="noopener"
        className="flex min-h-11 items-center px-3.5 text-sm text-text-muted transition-colors hover:text-text"
      >
        View website&nbsp;<span aria-hidden="true">↗</span>
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
      <SignOutButton className="px-3.5 text-sm" />
    </nav>
  );
}

/** Narrow screens: wordmark, section links and sign out. */
export function AdminTopBar() {
  return (
    <header className="border-b border-divider lg:hidden">
      <div className="flex items-center justify-between gap-4 px-5 pt-3">
        <AdminWordmark />
        <SignOutButton className="text-sm font-semibold" />
      </div>
      <nav aria-label="Admin" className="flex gap-1 overflow-x-auto px-3 pb-2 text-sm font-medium">
        {sections.map((item) => (
          <a
            key={item.href}
            href={item.href}
            className="flex min-h-11 shrink-0 items-center rounded-full px-3 text-text-muted hover:text-text"
          >
            {item.label}
          </a>
        ))}
        <Link href="/" className="flex min-h-11 shrink-0 items-center rounded-full px-3 text-text-muted hover:text-text">
          View website
        </Link>
      </nav>
    </header>
  );
}

/** "Signed in as …", read from the session. */
export async function SignedInAs() {
  const { email } = await requireStaff();
  if (!email) return null;
  return (
    <p className="mb-2 px-3.5 text-[13px] break-all text-text-faint">
      Signed in as
      <br />
      <span className="text-text-subtle">{email}</span>
    </p>
  );
}
