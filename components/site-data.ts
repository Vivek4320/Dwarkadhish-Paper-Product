export const products = [
  {
    category: "STUDENT ESSENTIALS",
    title: "Classic Study Notebook",
    description: "For notes, revision and classroom use.",
    cover: "STUDY|NOTES",
    coverClass: "cover-red",
    artClass: "art-cream",
  },
  {
    category: "BUSINESS & CORPORATE",
    title: "Branded Office Notebook",
    description: "Professional notebooks with your logo.",
    cover: "YOUR|BRAND",
    coverClass: "cover-navy",
    artClass: "art-blue",
  },
  {
    category: "GIFTING",
    title: "Personalised Gift Journal",
    description: "A thoughtful notebook for special moments.",
    cover: "A LITTLE|GIFT",
    coverClass: "cover-gold",
    artClass: "art-pink",
  },
  {
    category: "EVERYDAY WRITING",
    title: "Minimal Daily Journal",
    description: "Clean design for plans and ideas.",
    cover: "DAILY|JOURNAL",
    coverClass: "cover-paper",
    artClass: "art-green",
  },
];
export const navItems = [
  ["Home", "/"],
  ["Products", "/products"],
  ["Customize Book", "/customize-book"],
  ["About Us", "/about"],
  ["Contact", "/contact"],
];
export const benefits = [
  ["✦", "Custom notebook covers"],
  ["▤", "Multiple sizes & bindings"],
  ["◎", "Branding for businesses"],
  ["↗", "Production-ready workflow"],
];
export const features = [
  ["01", "Choose a size", "A4 · A5 · A6 · Pocket"],
  ["02", "Design the cover", "Text · Colour · Logo"],
  ["03", "Set page details", "Ruled · Plain · Grid"],
  ["04", "Save or enquire", "Keep your design"],
];

/**
 * Clients shown in the home page "Our Clients" carousel.
 *
 * These are PLACEHOLDERS. To use a real client, replace the entry with its
 * name and (optionally) a logo file placed in /public/clients, e.g.
 *   { name: "Acme Stationers", logo: "/clients/acme.png" }
 * Without a logo, a monogram badge is shown instead.
 */
export type ClientItem = {
  name: string;
  logo?: string;
  row: 1 | 2;
};

export const clients: ClientItem[] = [
  // Row 1 — Defence, Space, Energy & Central Govt / PSUs
  {
    name: "Ministry of Defence",
    logo: "/clients/ministry-of-defence.png",
    row: 1,
  },
  { name: "Indian Army", logo: "/clients/indian-army.png", row: 1 },
  { name: "Indian Air Force", logo: "/clients/indian-air-force.png", row: 1 },
  { name: "Indian Navy", logo: "/clients/indian-navy.png", row: 1 },
  {
    name: "Indian Coast Guard",
    logo: "/clients/indian-coast-guard.png",
    row: 1,
  },
  { name: "BSF", logo: "/clients/bsf.png", row: 1 },
  { name: "SRP", logo: "/clients/srp.png", row: 1 },
  { name: "Gujarat Police", logo: "/clients/gujarat-police.png", row: 1 },
  { name: "ISRO", logo: "/clients/isro.png", row: 1 },
  { name: "BARC Mumbai", logo: "/clients/mumbai-barc.png", row: 1 },
  { name: "NPCIL", logo: "/clients/npcil.png", row: 1 },
  {
    name: "Bharat Heavy Electrical Limited",
    logo: "/clients/bhel.png",
    row: 1,
  },
  {
    name: "MIDHANI (Mishra Dhatu Nigam)",
    logo: "/clients/midhani.png",
    row: 1,
  },
  { name: "Bharat Petroleum", logo: "/clients/bharat-petroleum.png", row: 1 },
  { name: "Indian Oil Corporation", logo: "/clients/indian-oil.png", row: 1 },
  { name: "GSPC LNG Ltd", logo: "/clients/gspc-lng.png", row: 1 },
  { name: "Indian Railway", logo: "/clients/indian-railway.png", row: 1 },
  {
    name: "Govt of India Stationery Dept.",
    logo: "/clients/govt-stationery.png",
    row: 1,
  },

  // Row 2 — Airports, Hospitals, Education, Gujarat Power & Private
  { name: "AAI Kolkata", logo: "/clients/aai.png", row: 2 },
  { name: "AAI Tejpur", logo: "/clients/aai-tejpur.png", row: 2 },
  { name: "AIIMS Hospital Nagpur", logo: "/clients/aiims-nagpur.png", row: 2 },
  { name: "ESIC Hospital, Kolkata", logo: "/clients/esic-kolkata.png", row: 2 },
  {
    name: "Sainik School Sangathan",
    logo: "/clients/sainik-school.png",
    row: 2,
  },
  {
    name: "Kendriya Vidyalaya Sangathan",
    logo: "/clients/kendriya-vidyalaya.png",
    row: 2,
  },
  {
    name: "Jawahar Navodaya Vidyalaya",
    logo: "/clients/jawahar-navodaya.png",
    row: 2,
  },
  { name: "PGVCL", logo: "/clients/pgvcl.png", row: 2 },
  { name: "GETCO", logo: "/clients/getco.png", row: 2 },
  { name: "GEB", logo: "/clients/geb.png", row: 2 },
  { name: "Reliance Ind.", logo: "/clients/reliance.png", row: 2 },
  { name: "Adani", logo: "/clients/adani.png", row: 2 },
  { name: "Suzlon", logo: "/clients/suzlon.png", row: 2 },
  { name: "Nayara", logo: "/clients/nayara.png", row: 2 },
  { name: "Powerica", logo: "/clients/powerica.png", row: 2 },
  { name: "Greenko", logo: "/clients/greenko.png", row: 2 },
  {
    name: "Shree Samarth Group of Company",
    logo: "/clients/shree-samarth.png",
    row: 2,
  },
];
