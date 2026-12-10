/**
 * Company, office and regulatory data.
 *
 * PLACEHOLDER CONTENT: every licence number, address and phone number below is a
 * placeholder. Do not invent real numbers. Replace each value with the figure on
 * the issued licence before launch, and keep the bracketed form until then so
 * placeholders stay visible on the page.
 */
export const site = {
  name: "LegaC Vista Properties",
  shortName: "LegaC Vista",
  url: "https://www.legacvista.example", // PLACEHOLDER: production domain
  group: { name: "LegaC group", url: "https://legac.capital" },

  regulatory: {
    brokerageLicence: "[Brokerage licence no. — placeholder]",
    reraOrn: "[RERA ORN — placeholder]",
    tradeLicence: "[DED / DLD trade licence no. — placeholder]",
  },

  offices: [
    {
      id: "dubai",
      city: "Dubai",
      entity: "LegaC Vista Properties", // operating entity, via LegaC LLC, Dubai — PLACEHOLDER: confirm legal form
      address: ["[Office address line — placeholder]", "Dubai, United Arab Emirates"],
      timeZone: "Asia/Dubai",
      coords: "25.2048° N, 55.2708° E",
    },
    {
      id: "zug",
      city: "Zug",
      entity: "LegaC Capital AG", // group parent; separate from the brokerage activity
      address: ["[Office address line — placeholder]", "6300 Zug, Switzerland"],
      timeZone: "Europe/Zurich",
      coords: "47.1662° N, 8.5155° E",
    },
  ],

  contact: {
    email: "office@legacvista.example", // PLACEHOLDER
    whatsapp: "https://wa.me/000000000000", // PLACEHOLDER: replace with the advisory line
  },
} as const;
