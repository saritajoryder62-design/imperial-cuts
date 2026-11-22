"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const VISIT_KEY = "ic-visit";

/**
 * Counts page views for the admin dashboard's "Website performance" tiles.
 *
 * No cookies and no personal data. A "visit" is one browser tab session: a
 * random id kept in sessionStorage, which the browser deletes when the tab
 * closes. Visitors who ask not to be tracked (Global Privacy Control or Do
 * Not Track) are skipped.
 *
 * Used in the public site layouts only, so admin pages are never counted.
 */
export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
    if (nav.globalPrivacyControl || nav.doNotTrack === "1") return;

    let visitId: string;
    try {
      visitId = sessionStorage.getItem(VISIT_KEY) ?? crypto.randomUUID();
      sessionStorage.setItem(VISIT_KEY, visitId);
    } catch {
      return; // Storage blocked (some private modes): skip rather than guess.
    }

    fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ visitId, path: pathname, referrer: document.referrer }),
      keepalive: true,
    }).catch(() => {
      // Analytics must never break the page.
    });
  }, [pathname]);

  return null;
}
