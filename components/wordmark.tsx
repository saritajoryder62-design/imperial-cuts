import Link from "next/link";
import { CrownIcon } from "@/components/icons";

/** Gold crown + "IMPERIAL CUTS". Links home. */
export function Wordmark() {
  return (
    <Link
      href="/"
      aria-label="Imperial Cuts – home"
      className="flex min-h-11 shrink-0 items-center gap-2.5 text-text"
    >
      <CrownIcon size={26} className="text-gold" />
      <span className="font-display text-lg font-semibold tracking-[0.12em] uppercase md:text-[22px]">
        Imperial <span className="text-gold">Cuts</span>
      </span>
    </Link>
  );
}
