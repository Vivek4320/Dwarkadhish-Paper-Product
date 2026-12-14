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
export const PRODUCT_LABEL_PATH = "branding/product-label.png";
export const WARRIOR_LOGO_PATH = "branding/warrior-logo.png";

/** Active cover templates shown in the customizer. */
export const BOOK_TEMPLATES: readonly BookTemplate[] = [
  {
    id: "24",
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
    id: "25",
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
    id: "26",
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
    id: "27",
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
    id: "28",
    name: "Crimson Edge",
    image: "/Templates/classic/Crimson Edge.png",
    overlay: "/Templates/classic/Crimson Edge Overlay.png",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "29",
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
    id: "30",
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
    id: "31",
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
    id: "32",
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
    id: "33",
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
    id: "34",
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
    id: "35",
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
    id: "36",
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
    id: "37",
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

/** Template artwork + transparent overlay and spine position for each cover. */
export const TEMPLATE_ART: Record<string, BookTemplate> = {
  ...Object.fromEntries(BOOK_TEMPLATES.map((t) => [t.id, t])),
};

export function getTemplate(templateId?: string | null): BookTemplate {
  if (templateId && TEMPLATE_ART[templateId]) {
    return TEMPLATE_ART[templateId];
  }
  return BOOK_TEMPLATES[0];
}

export type Rect = { x: number; y: number; width: number; height: number };

/** Branding image boxes in the shared 1440x1000 open-notebook canvas. */
export function getBrandingBoxes(spineStart: number): {
  label: Rect;
  logo: Rect;
} {
  const spineX = (spineStart / 100) * CANVAS_WIDTH;
  const frontStart = ((100 - spineStart) / 100) * CANVAS_WIDTH;
  const labelWidth = Math.min(300, Math.max(180, spineX - 24));
  const logoWidth = 118;
  return {
    label: {
      x: 12,
      y: CANVAS_HEIGHT - 112,
      width: labelWidth,
      height: 96,
    },
    logo: {
      x: Math.max(frontStart + 12, CANVAS_WIDTH - logoWidth - 18),
      y: 18,
      width: logoWidth,
      height: 54,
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
