import type { WeekHours } from "@/lib/data";
import { site, siteUrl } from "@/lib/site";

// schema.org day names, indexed by weekday (0 = Sunday), as in opening_hours.
const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/**
 * Business details for Google (schema.org HairSalon) in a JSON-LD script tag.
 * Google reads this to link the website to the shop's Maps listing.
 * Uses the same opening hours the Location section shows.
 * Test it with https://search.google.com/test/rich-results once the site is live.
 */
export function LocalBusinessJsonLd({ hours }: { hours: WeekHours }) {
  const openingHoursSpecification = [];
  for (let day = 0; day < 7; day++) {
    const slot = hours[day];
    if (slot) {
      openingHoursSpecification.push({
        "@type": "OpeningHoursSpecification",
        dayOfWeek: DAY_NAMES[day],
        opens: slot.open,
        closes: slot.close,
      });
    }
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "HairSalon",
    name: site.name,
    url: siteUrl,
    image: `${siteUrl}/images/logo-sign.jpg`,
    // TODO(client): add telephone once the shop confirms its number.
    address: {
      "@type": "PostalAddress",
      streetAddress: site.address,
      addressLocality: site.town,
      addressRegion: "Bay of Plenty",
      addressCountry: "NZ",
    },
    sameAs: [site.facebookUrl, site.instagramUrl],
    ...(openingHoursSpecification.length > 0 && { openingHoursSpecification }),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  );
}
