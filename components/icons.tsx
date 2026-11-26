/**
 * Inline stroke icons from the approved design. All are decorative
 * (aria-hidden); the element around them carries the text or aria-label.
 */
import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Stroke({ size = 24, strokeWidth = 1.5, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

export function CrownIcon(props: IconProps) {
  return (
    <Stroke strokeWidth={1.6} {...props}>
      <path d="M3 18h18l-2-10-4 4-3-7-3 7-4-4z" />
    </Stroke>
  );
}

export function ScissorsIcon(props: IconProps) {
  return (
    <Stroke {...props}>
      <circle cx="6" cy="6" r="3" />
      <circle cx="6" cy="18" r="3" />
      <path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12" />
    </Stroke>
  );
}

export function ClipperIcon(props: IconProps) {
  return (
    <Stroke {...props}>
      <path d="M3 17 14 6l4 4L7 21H3z" />
      <path d="M14 6l3-3 4 4-3 3" />
    </Stroke>
  );
}

export function BeardIcon(props: IconProps) {
  return (
    <Stroke {...props}>
      <path d="M5 8c0 7 3 12 7 12s7-5 7-12" />
      <path d="M9 13c1 1 5 1 6 0" />
    </Stroke>
  );
}

export function CombIcon(props: IconProps) {
  return (
    <Stroke {...props}>
      <path d="M4 4h16v5H4z" />
      <path d="M6 9v3M9 9v3M12 9v3M15 9v3M18 9v3" />
      <path d="M8 20l8-6" />
    </Stroke>
  );
}

export function KidIcon(props: IconProps) {
  return (
    <Stroke {...props}>
      <circle cx="12" cy="8" r="4" />
      <path d="M5 21c1-4 4-6 7-6s6 2 7 6" />
    </Stroke>
  );
}

export function CardIcon(props: IconProps) {
  return (
    <Stroke strokeWidth={1.8} {...props}>
      <rect x="2" y="6" width="20" height="13" rx="2" />
      <path d="M2 10h20" />
    </Stroke>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <Stroke {...props}>
      <path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </Stroke>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Stroke {...props}>
      <rect x="3" y="5" width="18" height="16" rx="2" />
      <path d="M3 10h18M8 3v4M16 3v4" />
    </Stroke>
  );
}

export function CheckCircleIcon(props: IconProps) {
  return (
    <Stroke {...props}>
      <path d="M8 12l3 3 5-6" />
      <circle cx="12" cy="12" r="9" />
    </Stroke>
  );
}

/** Circle with a slash: "Close off time" in the admin panel. */
export function BanIcon(props: IconProps) {
  return (
    <Stroke strokeWidth={1.8} {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M5.6 5.6l12.8 12.8" />
    </Stroke>
  );
}

export function ChevronDownIcon(props: IconProps) {
  return (
    <Stroke strokeWidth={2} {...props}>
      <path d="m6 9 6 6 6-6" />
    </Stroke>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Stroke strokeWidth={1.8} {...props}>
      <path d="M4 7h16M4 12h16M4 17h16" />
    </Stroke>
  );
}

export function PlayIcon(props: IconProps) {
  return (
    <Stroke strokeWidth={1.8} {...props}>
      <path d="M7 4.5v15l12-7.5z" fill="currentColor" />
    </Stroke>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <Stroke strokeWidth={1.8} {...props}>
      <path d="M8 5v14M16 5v14" strokeWidth={3} />
    </Stroke>
  );
}

/** Facebook glyph in a gold circle, for the footer. */
export function FacebookBadge({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <circle cx="12" cy="12" r="12" fill="#C9A36A" />
      <path
        d="M13.2 19v-6h2l.3-2.4h-2.3V9.1c0-.7.2-1.2 1.2-1.2h1.2V5.8c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.8h-2V13h2v6z"
        fill="#000000"
      />
    </svg>
  );
}
