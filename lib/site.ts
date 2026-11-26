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
  // TODO(client): confirm spelling – "imperal" (no i after the r) vs "imperial".
  email: "imperalcutstepuke@gmail.com",
  facebookUrl: "https://www.facebook.com/p/Imperial-Cuts-61593809334943/",
  // TODO(client): phone number.
  address: "19 Banquet Street",
  // The shop is not listed on Google yet, so the map searches the street
  // address rather than the shop name.
  mapsQuery: "19 Banquet Street, Te Puke, New Zealand",
  timeZone: "Pacific/Auckland",
} as const;

export const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.mapsQuery)}`;
export const mapsEmbedUrl = `https://www.google.com/maps?q=${encodeURIComponent(site.mapsQuery)}&output=embed`;

// Shop hygiene and quality standards shown in the footer.
export const standards = [
  "Tools cleaned & sanitised between every client",
  "Professional barbering & modern styling",
  "Dedicated hygiene & personal care standards",
];
