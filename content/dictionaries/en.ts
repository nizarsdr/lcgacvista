/**
 * English dictionary: the source of all interface copy.
 * Arabic (ar.ts) must keep exactly this shape; TypeScript enforces it.
 *
 * Tone: Swiss restraint. Short factual sentences. Never "dream", "luxury
 * lifestyle", "once in a lifetime", exclamation marks or return claims.
 */
const en = {
  meta: {
    title: "LegaC Vista Properties",
    titleTemplate: "%s · LegaC Vista Properties",
    description:
      "Exceptional residences and select commercial property in Dubai, Abu Dhabi and Ras Al Khaimah. A Swiss-run real estate house, part of the LegaC group.",
  },

  a11y: {
    skip: "Skip to content",
    home: "LegaC Vista Properties, home",
    primaryNav: "Primary",
    language: "Language",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    gridToggle: "Press Shift + G to show the layout grid",
  },

  nav: {
    collection: "Collection",
    communities: "Communities",
    advisory: "Advisory",
    about: "About",
    journal: "Journal",
    contact: "Contact",
    menu: "Menu",
    close: "Close",
  },

  home: {
    hero: {
      label: "UAE · Residences and select commercial property",
      headline: ["A clear", "view."],
      intro:
        "A small number of apartments, penthouses, villas and plots in Dubai, Abu Dhabi and Ras Al Khaimah. Each one described by its floor, its orientation and what it sees.",
      floor: "Floor",
      of: "of",
      faces: "Faces",
      reference: "Reference",
      orientation: "Orientation",
      coordinates: "Coordinates",
      pause: "Pause the slideshow",
      play: "Play the slideshow",
      plate: "Plate",
      placeholderNote: "Placeholder plate. Photography to follow.",
    },
    skyline: {
      label: "Select an emirate",
      hint: "Each skyline opens its part of the collection.",
      view: "View properties",
      count: "{n} properties",
    },
    approach: {
      number: "02",
      label: "Approach",
      manifesto:
        "In a vertical city, a property is defined by its height, its orientation and its view. We advise on few of them, and describe each one precisely.",
      principles: [
        {
          title: "Clarity",
          body: "Every property is set out as a data sheet: floor, orientation, view, area, charges and title. Figures are indicative and verified before any commitment.",
        },
        {
          title: "Discretion",
          body: "One advisor handles each enquiry, in confidence. Client names are not published and listings are not circulated without the owner's consent.",
        },
        {
          title: "Long horizon",
          body: "We work with owners and buyers over years, not campaigns. Legal, tax and financing questions go to independent counsel.",
        },
      ],
    },
    collection: {
      number: "03",
      label: "Collection",
      note: "The collection follows in the next stage.",
    },
  },

  emirates: {
    dubai: "Dubai",
    "abu-dhabi": "Abu Dhabi",
    rak: "Ras Al Khaimah",
  },

  compass: {
    N: "north",
    NE: "north-east",
    E: "east",
    SE: "south-east",
    S: "south",
    SW: "south-west",
    W: "west",
    NW: "north-west",
  },

  ruler: {
    label: "Elevation",
    floor: "FL",
  },

  stub: {
    label: "In preparation",
    body: "This page is part of a later build stage.",
  },

  footer: {
    offices: "Offices",
    sitemap: "Index",
    legal: "Legal",
    imprint: "Imprint",
    privacy: "Privacy",
    terms: "Terms",
    cookies: "Cookies",
    regulatory: "Regulatory",
    brokerageLicence: "Brokerage licence",
    reraOrn: "RERA ORN",
    tradeLicence: "Trade licence",
    group: "Part of the LegaC group",
    disclaimer:
      "The information on this site is for general purposes only. It is not an offer, and it is not legal, tax or financial advice. Property details are indicative and subject to verification. This site is operated by LegaC Vista Properties and is separate from the investment activities of LegaC Capital AG.",
    rights: "All rights reserved.",
    localTime: "Local time",
  },

  system: {
    title: "Design system",
    intro: "Palette, type scale, grid and marks used across the site. Internal reference; not indexed.",
    palette: "Palette",
    type: "Typography",
    marks: "Marks",
    grid: "Grid",
    sample: "Downtown, floor 64, facing north-west",
  },
};

export default en;
export type Dictionary = typeof en;
