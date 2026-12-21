export type PhotoFitMode = "contain" | "cover";
export type CoverSide = "front" | "back";

export type BookTemplate = {
  id: string;
  name: string;
  image: string;
  overlay: string;
  spine: { start: number; end: number };
  safeArea: { top: number; bottom: number };
  color: string;
  text: string;
  textColor: string;
};

export const CANVAS_WIDTH = 1440;
export const CANVAS_HEIGHT = 1000;

/** Public asset paths used by the notebook branding layer and design tests. */
export const PRODUCT_LABEL_PATH = "branding/product-label.svg";
export const WARRIOR_LOGO_PATH = "branding/warrior-logo.png";
export const PRODUCT_LABEL_ASPECT = 2400 / 533;
export const WARRIOR_LOGO_ASPECT = 2172 / 724;

/** Active Classic cover templates shown in the customizer (IDs 1–14). */
export const BOOK_TEMPLATES: readonly BookTemplate[] = [
  {
    id: "1",
    name: "Aqua Chevron",
    image: "/Templates/classic/Aqua Chevron.png",
    overlay: "/Templates/classic/Aqua Chevron Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "2",
    name: "Arctic Flow",
    image: "/Templates/classic/Arctic Flow.png",
    overlay: "/Templates/classic/Arctic Flow Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "3",
    name: "Burgundy Royale",
    image: "/Templates/classic/Burgundy Royale.png",
    overlay: "/Templates/classic/Burgundy Royale Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "4",
    name: "Classic Elegance",
    image: "/Templates/classic/Classic Elegance.png",
    overlay: "/Templates/classic/Classic Elegance Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "5",
    name: "Crimson Edge",
    image: "/Templates/classic/Crimson Edge.png",
    overlay: "/Templates/classic/Crimson Edge Overley.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "6",
    name: "Emerald Waves",
    image: "/Templates/classic/Emerald Waves.png",
    overlay: "/Templates/classic/Emerald Waves Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "7",
    name: "Golden Tide",
    image: "/Templates/classic/Golden Tide.png",
    overlay: "/Templates/classic/Golden Tide Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "8",
    name: "Midnight Edge",
    image: "/Templates/classic/Midnight Edge.png",
    overlay: "/Templates/classic/Midnight Edge Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "9",
    name: "Ocean Wave",
    image: "/Templates/classic/Ocean Wave.png",
    overlay: "/Templates/classic/Ocean Wave Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "10",
    name: "Oceanic Geometry",
    image: "/Templates/classic/Oceanic Geometry.png",
    overlay: "/Templates/classic/Oceanic Geometry Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "11",
    name: "Prestige Frame",
    image: "/Templates/classic/Prestige Frame.png",
    overlay: "/Templates/classic/Prestige Frame Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "12",
    name: "Royal Geometry",
    image: "/Templates/classic/Royal Geometry.png",
    overlay: "/Templates/classic/Royal Geometry Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "13",
    name: "Royal Heritage",
    image: "/Templates/classic/Royal Heritage.png",
    overlay: "/Templates/classic/Royal Heritage Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "14",
    name: "Sunset Horizon",
    image: "/Templates/classic/Sunset Horizon.png",
    overlay: "/Templates/classic/Sunset Horizon Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
];

/** Nature & Special Occasions (Birthday) templates registered for Order List, 3D Preview & PDF Export. */
const EXTRA_TEMPLATES: readonly BookTemplate[] = [
  // --- Nature (nature-1 to nature-3) ---
  {
    id: "nature-1",
    name: "Youva Yellow",
    image: "/Templates/nature/overlay1_youvayellow_clean.png",
    overlay: "/Templates/nature/overlay1_youvayellow_clean.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FBBF04",
    text: "",
    textColor: "#202020",
  },
  {
    id: "nature-2",
    name: "Royal Blue",
    image: "/Templates/nature/overlay2_royalblue_clean.png",
    overlay: "/Templates/nature/overlay2_royalblue_clean.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#1D4ED8",
    text: "",
    textColor: "#202020",
  },
  {
    id: "nature-3",
    name: "Emerald Green",
    image: "/Templates/nature/overlay3_emeraldgreen_clean.png",
    overlay: "/Templates/nature/overlay3_emeraldgreen_clean.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#059669",
    text: "",
    textColor: "#202020",
  },

  // --- Special Occasions / Birthday (bday-1 to bday-6) ---
  {
    id: "bday-1",
    name: "Cake & Satin Ribbons",
    image: "/Templates/birthday/cake_satin_ribbons.png",
    overlay: "/Templates/birthday/cake_satin_ribbons.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#E8B4B8",
    text: "",
    textColor: "#202020",
  },
  {
    id: "bday-2",
    name: "Cherry Blossom & Butterflies",
    image: "/Templates/birthday/cherry_blossom_butterflies.png",
    overlay: "/Templates/birthday/cherry_blossom_butterflies.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#F4C2C2",
    text: "",
    textColor: "#202020",
  },
  {
    id: "bday-3",
    name: "Watercolor Bunting",
    image: "/Templates/birthday/watercolor_bunting.png",
    overlay: "/Templates/birthday/watercolor_bunting.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#60A5FA",
    text: "",
    textColor: "#202020",
  },
  {
    id: "bday-4",
    name: "Peach Champagne",
    image: "/Templates/birthday/peach_champagne.png",
    overlay: "/Templates/birthday/peach_champagne.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FDBA74",
    text: "",
    textColor: "#202020",
  },
  {
    id: "bday-5",
    name: "Lavender Dream",
    image: "/Templates/birthday/lavender_dream.png",
    overlay: "/Templates/birthday/lavender_dream.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#C084FC",
    text: "",
    textColor: "#202020",
  },
  {
    id: "bday-6",
    name: "Party Polaroid",
    image: "/Templates/birthday/party_polaroid.png",
    overlay: "/Templates/birthday/party_polaroid.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#F43F5E",
    text: "",
    textColor: "#202020",
  },
];

/** Template artwork + transparent overlay and spine position for each cover. */
export const TEMPLATE_ART: Record<string, BookTemplate> = {
  ...Object.fromEntries(BOOK_TEMPLATES.map((t) => [t.id, t])),
  ...Object.fromEntries(EXTRA_TEMPLATES.map((t) => [t.id, t])),
};

const LEGACY_TEMPLATE_IDS: Record<string, string> = {
  "24": "1",
  "25": "2",
  "26": "3",
  "27": "4",
  "28": "5",
  "29": "6",
  "30": "7",
  "31": "8",
  "32": "9",
  "33": "10",
  "34": "11",
  "35": "12",
  "36": "13",
  "37": "14",
  "nature-youva-yellow": "nature-1",
  "nature-royal-blue": "nature-2",
  "nature-emerald-green": "nature-3",
  "bday-crimson-gold-festive": "bday-1",
  "bday-cake-satin-ribbons": "bday-1",
  "bday-cherry-blossom-butterflies": "bday-2",
  "bday-watercolor-bunting": "bday-3",
  "bday-peach-champagne": "bday-4",
  "bday-lavender-dream": "bday-5",
  "bday-party-polaroid": "bday-6",
};

export function isValidTemplateId(templateId: unknown): templateId is string {
  return (
    typeof templateId === "string" &&
    (templateId in TEMPLATE_ART || templateId in LEGACY_TEMPLATE_IDS)
  );
}

export function getTemplate(templateId?: string | null): BookTemplate {
  const resolvedId = templateId
    ? (LEGACY_TEMPLATE_IDS[templateId] ?? templateId)
    : undefined;
  if (resolvedId && TEMPLATE_ART[resolvedId]) {
    return TEMPLATE_ART[resolvedId];
  }
  return BOOK_TEMPLATES[0];
}

export type Rect = { x: number; y: number; width: number; height: number };

/** Branding image boxes in the shared 1440x1000 open-notebook canvas. */
export function getBrandingBoxes(spineStart: number): {
  label: Rect;
  logo: Rect;
} {
  const labelWidth = (spineStart / 100) * CANVAS_WIDTH;
  const labelHeight = labelWidth / PRODUCT_LABEL_ASPECT;
  const logoWidth = 0.115 * CANVAS_WIDTH;
  const logoHeight = logoWidth / WARRIOR_LOGO_ASPECT;
  return {
    label: {
      x: 0,
      y: CANVAS_HEIGHT - labelHeight,
      width: labelWidth,
      height: labelHeight,
    },
    logo: {
      x: CANVAS_WIDTH * (1 - 0.028) - logoWidth,
      y: 0.032 * CANVAS_HEIGHT,
      width: logoWidth,
      height: logoHeight,
    },
  };
}

/** Exact photo clipping rectangle on the 1440x1000 spread for a given side and fit mode. */
export function getPhotoSlotRect(
  template: BookTemplate,
  side: CoverSide,
  fit: PhotoFitMode,
): Rect {
  if (fit === "cover") {
    if (side === "back") {
      return {
        x: 0,
        y: 0,
        width: (template.spine.start / 100) * CANVAS_WIDTH,
        height: CANVAS_HEIGHT,
      };
    }
    const x = (template.spine.end / 100) * CANVAS_WIDTH;
    return {
      x,
      y: 0,
      width: CANVAS_WIDTH - x,
      height: CANVAS_HEIGHT,
    };
  }

  const topPct = template.safeArea.top;
  const heightPct = 100 - template.safeArea.top - template.safeArea.bottom;
  const y = (topPct / 100) * CANVAS_HEIGHT;
  const height = (heightPct / 100) * CANVAS_HEIGHT;

  if (side === "back") {
    return {
      x: 0.015 * CANVAS_WIDTH,
      y,
      width: (template.spine.start / 100 - 0.03) * CANVAS_WIDTH,
      height,
    };
  }

  const x = (template.spine.end / 100 + 0.015) * CANVAS_WIDTH;
  return {
    x,
    y,
    width: ((100 - template.spine.end) / 100 - 0.03) * CANVAS_WIDTH,
    height,
  };
}

/** Exact image draw box (both in 1440x1000 canvas units and slot-relative percentages). */
export function computePhotoPlacement(
  slot: Rect,
  imgSize: { width: number; height: number },
  fit: PhotoFitMode,
  zoom: number,
  position: { x: number; y: number },
) {
  const safeW = Math.max(1, imgSize.width);
  const safeH = Math.max(1, imgSize.height);
  const baseScale =
    fit === "contain"
      ? Math.min(slot.width / safeW, slot.height / safeH)
      : Math.max(slot.width / safeW, slot.height / safeH);
  const clampedZoom = Math.min(2.5, Math.max(0.5, zoom));
  const width = safeW * baseScale * clampedZoom;
  const height = safeH * baseScale * clampedZoom;
  const x = slot.x + (slot.width - width) * (position.x / 100);
  const y = slot.y + (slot.height - height) * (position.y / 100);

  return {
    x,
    y,
    width,
    height,
    relLeftPct: ((x - slot.x) / slot.width) * 100,
    relTopPct: ((y - slot.y) / slot.height) * 100,
    relWidthPct: (width / slot.width) * 100,
    relHeightPct: (height / slot.height) * 100,
  };
}
