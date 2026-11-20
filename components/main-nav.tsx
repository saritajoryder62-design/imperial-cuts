"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import { MenuIcon } from "@/components/icons";

const links = [
  { href: "/#top", label: "Home" },
  { href: "/#about", label: "About Us" },
  { href: "/#services", label: "Services" },
  { href: "/#barbers", label: "Barbers" },
  { href: "/#location", label: "Location" },
  { href: "/events", label: "Events" },
  { href: "/opportunities", label: "Opportunities" },
];

/**
 * One link list for every screen size (styles in globals.css).
 * Below 900px the list is a native popover: the browser handles
 * open/close, Escape and tapping outside.
 */
export function MainNav() {
  const menuRef = useRef<HTMLUListElement>(null);

  // Close the popover if the window grows into the desktop layout.
  useEffect(() => {
    const wide = window.matchMedia("(width >= 56.25rem)");
    const onChange = () => {
      if (wide.matches) closeMenu(menuRef.current);
    };
    wide.addEventListener("change", onChange);
    return () => wide.removeEventListener("change", onChange);
  }, []);

  // Same-page links (#about) do not navigate, so close the menu by hand.
  function handleClick(event: MouseEvent<HTMLUListElement>) {
    if ((event.target as Element).closest("a")) closeMenu(menuRef.current);
  }

  return (
    <nav aria-label="Main" className="order-last md:order-none">
      <button
        type="button"
        className="menu-button flex size-11 items-center justify-center rounded-full border border-border text-text transition-colors hover:border-gold hover:text-gold"
        popoverTarget="site-menu"
        aria-controls="site-menu"
        aria-label="Menu"
      >
        <MenuIcon size={22} />
      </button>
      <ul
        id="site-menu"
        ref={menuRef}
        popover="auto"
        onClick={handleClick}
        className="site-menu text-sm font-semibold tracking-[0.08em] uppercase"
      >
        {links.map((link) => (
          <li key={link.href}>
            <a href={link.href}>{link.label}</a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function closeMenu(menu: HTMLElement | null) {
  if (menu?.matches(":popover-open")) menu.hidePopover();
}
