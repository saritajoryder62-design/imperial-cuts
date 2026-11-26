import Link from "next/link";
import { CrownIcon } from "@/components/icons";

/**
 * Gold crown + "IMPERIAL BARBERS". Links home, or to `href` (the admin panel
 * uses its own). `small` keeps it at 18px, for the admin sidebar.
 */
export function Wordmark({
  href = "/",
  label = "Imperial Barbers – home",
  small = false,
}: {
  href?: string;
  label?: string;
  small?: boolean;
}) {
  return (
    <Link href={href} aria-label={label} className="flex min-h-11 shrink-0 items-center gap-2.5 text-text">
      <CrownIcon size={small ? 24 : 26} className="text-gold" />
      <span
        className={`font-display font-semibold tracking-[0.12em] uppercase ${
          small ? "text-lg whitespace-nowrap" : "text-lg md:text-[22px]"
        }`}
      >
        Imperial <span className="text-gold">Barbers</span>
      </span>
    </Link>
  );
}
