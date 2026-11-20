/**
 * Shared types and display helpers. Barbers, services, prices and opening
 * hours come from Supabase (see lib/catalog.ts); this file only holds the
 * parts of the home page that are presentation, such as photos and icons.
 */

export type Barber = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string | null;
};

export type Service = {
  id: string;
  slug: string;
  name: string;
  description: string;
  priceCents: number;
  priceFrom: boolean;
  durationMin: number;
};

/** Opening hours by weekday, 0 = Sunday ... 6 = Saturday. `null` = closed. */
export type WeekHours = Record<number, { open: string; close: string } | null>;

export type ServiceIcon = "scissors" | "clipper" | "beard" | "comb" | "kid";

/**
 * Home page service cards. Each card shows the services with the listed
 * slugs: one for most cards, both kids' services on the Kids Cut card.
 */
export type HomeCard = {
  key: string;
  name: string;
  /** Used when the card covers several services. */
  description?: string;
  slugs: string[];
  image: string;
  icon: ServiceIcon;
};

export const homeCards: HomeCard[] = [
  { key: "haircut", name: "Haircut", slugs: ["haircut"], image: "/images/svc-haircut.jpg", icon: "scissors" },
  { key: "skin-fade", name: "Skin Fade", slugs: ["skin-fade"], image: "/images/svc-skinfade.jpg", icon: "clipper" },
  { key: "beard-trim", name: "Beard Trim", slugs: ["beard-trim"], image: "/images/svc-beard.jpg", icon: "beard" },
  { key: "cut-beard", name: "Cut + Beard", slugs: ["cut-beard"], image: "/images/svc-cut-beard.jpg", icon: "comb" },
  {
    key: "kids-cut",
    name: "Kids Cut",
    description: "Sharp cuts for the little legends.",
    slugs: ["kids-preschool", "kids-16-under"],
    image: "/images/svc-kids.jpg",
    icon: "kid",
  },
];

/** Short labels for the kids' price lines on the home page. */
export const priceLineLabels: Record<string, string> = {
  "kids-preschool": "Pre-school",
  "kids-16-under": "16 & under",
};

/** "$55" from 5500 cents. Whole dollars only, as the shop prices are. */
export function formatPrice(cents: number): string {
  return `$${Math.round(cents / 100)}`;
}

/** "from $55" or "$30", depending on the service. */
export function servicePriceLabel(service: Pick<Service, "priceCents" | "priceFrom">): string {
  const price = formatPrice(service.priceCents);
  return service.priceFrom ? `from ${price}` : price;
}

export function initials(name: string): string {
  return name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .slice(0, 2)
    .join("");
}
