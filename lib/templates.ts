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

export const WARRIOR_LOGO_PATH = "/branding/warrior-logo.png";
export const PRODUCT_LABEL_PATH = "/branding/product-label.png";
export const WARRIOR_LOGO_ASPECT = 2172 / 724;
export const PRODUCT_LABEL_ASPECT = 1666 / 370;

/** Active cover templates shown in the customizer. */
export const BOOK_TEMPLATES: readonly BookTemplate[] = [
  {
    id: "1",
    name: "Template 1",
    image: "/Templates/Template-1.png",
    overlay: "/Templates/Template-1-overlay.png",
    spine: { start: 47.1, end: 52.8 },
    safeArea: { top: 15.5, bottom: 20.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "2",
    name: "Template 2",
    image: "/Templates/Template-2.png",
    overlay: "/Templates/Template-2-overlay.png",
    spine: { start: 48.0, end: 51.8 },
    safeArea: { top: 24.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "5",
    name: "Template 3",
    image: "/Templates/Template-5-clean.svg",
    overlay: "/Templates/Template-5-overlay.svg",
    spine: { start: 48.4, end: 52.3 },
    safeArea: { top: 27.5, bottom: 24.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "6",
    name: "Template 4",
    image: "/Templates/Template-6.svg",
    overlay: "/Templates/Template-6-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 14.5, bottom: 18.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "7",
    name: "Template 5",
    image: "/Templates/Template-7.svg",
    overlay: "/Templates/Template-7-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 21.5, bottom: 21.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "9",
    name: "Template 6",
    image: "/Templates/Template-9.svg",
    overlay: "/Templates/Template-9-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 16.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "10",
    name: "Template 7",
    image: "/Templates/Template-10.svg",
    overlay: "/Templates/Template-10-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 18.5, bottom: 21.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "11",
    name: "Template 8",
    image: "/Templates/Template-11.svg",
    overlay: "/Templates/Template-11-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 22.0, bottom: 23.5 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "12",
    name: "Template 9",
    image: "/Templates/Template-12.svg",
    overlay: "/Templates/Template-12-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 26.5, bottom: 27.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  {
    id: "13",
    name: "Template 10",
    image: "/Templates/Template-13.svg",
    overlay: "/Templates/Template-13-overlay.svg",
    spine: { start: 48.5, end: 51.5 },
    safeArea: { top: 24.0, bottom: 24.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
];

/** Legacy templates retained for resolving historical orders/cart items. */
const LEGACY_TEMPLATES: Record<string, BookTemplate> = {
  "3": {
    id: "3",
    name: "Template 3 (Legacy)",
    image: "/Templates/Template-3.png",
    overlay: "/Templates/Template-3-overlay.png",
    spine: { start: 47.8, end: 51.9 },
    safeArea: { top: 20.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
  "4": {
    id: "4",
    name: "Template 4 (Legacy)",
    image: "/Templates/Template-4.png",
    overlay: "/Templates/Template-4-overlay.png",
    spine: { start: 48.4, end: 52.3 },
    safeArea: { top: 13.0, bottom: 18.0 },
    color: "#FFFFFF",
    text: "",
    textColor: "#202020",
  },
};

/** Template artwork + transparent overlay and spine position for each cover. */
export const TEMPLATE_ART: Record<string, BookTemplate> = {
  ...LEGACY_TEMPLATES,
  ...Object.fromEntries(BOOK_TEMPLATES.map((t) => [t.id, t])),
};

export function getTemplate(templateId?: string | null): BookTemplate {
  if (templateId && TEMPLATE_ART[templateId]) {
    return TEMPLATE_ART[templateId];
  }
  return TEMPLATE_ART["1"];
}

export type Rect = { x: number; y: number; width: number; height: number };

/** Canonical coordinates (in 1440x1000 spread units) for Warrior logo and Product label. */
export function getBrandingBoxes(spineStart: number): {
  label: Rect;
  logo: Rect;
} {
  const labelW = ((spineStart - 1.6) / 100) * CANVAS_WIDTH;
  const labelH = labelW / PRODUCT_LABEL_ASPECT;
  const labelX = 0.008 * CANVAS_WIDTH;
  const labelY = CANVAS_HEIGHT * 0.98 - labelH;

  const logoW = 0.11 * CANVAS_WIDTH;
  const logoH = logoW / WARRIOR_LOGO_ASPECT;
  const logoX = CANVAS_WIDTH * 0.975 - logoW;
  const logoY = 0.025 * CANVAS_HEIGHT;

  return {
    label: { x: labelX, y: labelY, width: labelW, height: labelH },
    logo: { x: logoX, y: logoY, width: logoW, height: logoH },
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
