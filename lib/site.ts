/**
 * Shop details used across the site. Keep every contact detail here so a
 * change is made once.
 *
 * Values in [square brackets] are placeholders the client still has to
 * confirm (handover section 10).
 */
export const site = {
  name: "Imperial Barbers",
  town: "Te Puke",
  region: "Te Puke, Bay of Plenty",
  facebookUrl: "https://www.facebook.com/p/Imperial-Cuts-61593809334943/",
  instagramUrl: "https://www.instagram.com/imperial_barberz/",
  // TODO(client): phone number.
  address: "19B Queen Street",
  // The shop is not listed on Google yet, so the map searches the street
  // address rather than the shop name.
  mapsQuery: "19B Queen Street, Te Puke, New Zealand",
  timeZone: "Pacific/Auckland",
} as const;

/**
 * The live site address, with no trailing slash. Server-only use (metadata,
 * robots, sitemap, JSON-LD). Order: NEXT_PUBLIC_SITE_URL if set, then URL,
 * which Netlify sets at build time to the site's main address (the custom
 * domain once one is added, otherwise the .netlify.app address), then the
 * current live address for local builds.
 * TODO(client): update the fallback if the shop buys its own domain.
 */
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.URL ||
  "https://imperialbarbers.netlify.app"
).replace(/\/+$/, "");

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapsQuery)}`;
export const mapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&output=embed`;

// Shop hygiene and quality standards shown in the footer.
export const standards = [
  "Tools cleaned & sanitised between every client",
  "Professional barbering & modern styling",
  "Dedicated hygiene & personal care standards",
];
