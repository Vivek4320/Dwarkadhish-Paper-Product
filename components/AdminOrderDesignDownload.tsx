"use client";

import { useState } from "react";
import {
  CANVAS_HEIGHT,
  CANVAS_WIDTH,
  PRODUCT_LABEL_PATH,
  WARRIOR_LOGO_PATH,
  computePhotoPlacement,
  getBrandingBoxes,
  getPhotoSlotRect,
  getTemplate,
  type CoverSide,
  type PhotoFitMode,
} from "../lib/templates";
import { buildPdfFromJpeg } from "../lib/pdf-export";

type DesignOrder = {
  id: string;
  item: {
    templateId?: string;
    uploadedImage?: string | null;
    backUploadedImage?: string | null;
    coverText?: string;
    backCoverText?: string;
    frontTextColor?: string;
    backTextColor?: string;
    frontBold?: boolean;
    backBold?: boolean;
    frontItalic?: boolean;
    backItalic?: boolean;
    frontTextPosition?: { x: number; y: number };
    backTextPosition?: { x: number; y: number };
    frontTextSize?: number;
    backTextSize?: number;
    frontZoom?: number;
    backZoom?: number;
    frontPhotoFit?: PhotoFitMode;
    backPhotoFit?: PhotoFitMode;
    frontPhotoPosition?: { x: number; y: number };
    backPhotoPosition?: { x: number; y: number };
    [key: string]: unknown;
  };
};

const escapeXml = (value: string) =>
  value.replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&apos;",
      })[c] || c,
  );

const toPublicAssetPath = (path: string) =>
  path.startsWith("data:") || path.startsWith("http")
    ? path
    : `/${path.replace(/^\/+/, "")}`;

async function toDataUrl(path: string): Promise<string> {
  if (path.startsWith("data:")) return path;
  const response = await fetch(path);
  if (!response.ok) throw new Error("Notebook artwork could not be loaded.");
  const blob = await response.blob();
  return await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      typeof reader.result === "string"
        ? resolve(reader.result)
        : reject(new Error("Image conversion failed."));
    reader.onerror = () => reject(new Error("Image conversion failed."));
    reader.readAsDataURL(blob);
  });
}

async function fetchSvgLayer(path: string): Promise<string> {
  const response = await fetch(path);
  if (!response.ok)
    throw new Error("Template vector layer could not be loaded.");
  const raw = await response.text();
  const openTagMatch = raw.match(/<svg\b([^>]*)>/i);
  const viewBoxMatch = openTagMatch?.[1]?.match(/viewBox=["']([^"']+)["']/i);
  const viewBox = viewBoxMatch?.[1] || `0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}`;
  const inner = raw
    .replace(/^[\s\S]*?<svg\b[^>]*>/i, "")
    .replace(/<\/svg>\s*$/i, "");
  return `<svg x="0" y="0" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" viewBox="${escapeXml(viewBox)}" preserveAspectRatio="none">${inner}</svg>`;
}

function measureImage(src: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.onload = () =>
      resolve({
        width: img.naturalWidth || 1000,
        height: img.naturalHeight || 1000,
      });
    img.onerror = () => reject(new Error("Customer photo could not be read."));
    img.src = src;
  });
}

function wrapCoverText(value: string, maxWidthPx: number, fontSizePx: number) {
  const maxChars = Math.max(4, Math.floor(maxWidthPx / (fontSizePx * 0.56)));
  if (value.length <= maxChars) return [value];
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length ? lines : [value];
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export default function AdminOrderDesignDownload({
  order,
}: {
  order: DesignOrder;
}) {
  const [busy, setBusy] = useState<"svg" | "pdf" | null>(null);

  async function buildSvg() {
    const item = order.item || {};
    const template = getTemplate(item.templateId);
    const { start, end } = template.spine;
    const brandingBoxes = getBrandingBoxes(start);

    const isSvgTemplate = template.overlay.toLowerCase().endsWith(".svg");

    const [
      baseLayer,
      overlayLayer,
      backPhotoData,
      frontPhotoData,
      labelData,
      logoData,
    ] = await Promise.all([
      isSvgTemplate
        ? Promise.resolve(
            `<rect width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" fill="#ffffff"/>`,
          )
        : toDataUrl(template.image).then(
            (href) =>
              `<image width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" preserveAspectRatio="none" xlink:href="${href}"/>`,
          ),
      isSvgTemplate
        ? fetchSvgLayer(template.overlay)
        : toDataUrl(template.overlay).then(
            (href) =>
              `<image width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" preserveAspectRatio="none" xlink:href="${href}"/>`,
          ),
      item.backUploadedImage
        ? toDataUrl(item.backUploadedImage)
        : Promise.resolve(null),
      item.uploadedImage
        ? toDataUrl(item.uploadedImage)
        : Promise.resolve(null),
      toDataUrl(toPublicAssetPath(PRODUCT_LABEL_PATH)).catch(() => null),
      toDataUrl(toPublicAssetPath(WARRIOR_LOGO_PATH)).catch(() => null),
    ]);

    const backFit: PhotoFitMode = item.backPhotoFit ?? "cover";
    const frontFit: PhotoFitMode = item.frontPhotoFit ?? "cover";
    const backSlot = getPhotoSlotRect(template, "back", backFit);
    const frontSlot = getPhotoSlotRect(template, "front", frontFit);

    const [backSize, frontSize] = await Promise.all([
      backPhotoData ? measureImage(backPhotoData) : Promise.resolve(null),
      frontPhotoData ? measureImage(frontPhotoData) : Promise.resolve(null),
    ]);

    const renderPhotoElement = (
      side: CoverSide,
      photoData: string | null,
      photoSize: { width: number; height: number } | null,
      slot: ReturnType<typeof getPhotoSlotRect>,
      fit: PhotoFitMode,
      zoom: number,
      position: { x: number; y: number },
    ) => {
      if (!photoData || !photoSize) return "";
      const placement = computePhotoPlacement(
        slot,
        photoSize,
        fit,
        zoom,
        position,
      );
      return `<image x="${placement.x.toFixed(2)}" y="${placement.y.toFixed(2)}" width="${placement.width.toFixed(2)}" height="${placement.height.toFixed(2)}" preserveAspectRatio="none" clip-path="url(#${side}-clip)" xlink:href="${photoData}"/>`;
    };

    const backW = (start / 100) * CANVAS_WIDTH;
    const frontX = (end / 100) * CANVAS_WIDTH;
    const frontW = CANVAS_WIDTH - frontX;

    const makeText = (value: string | undefined, side: CoverSide) => {
      if (!value) return "";
      const front = side === "front";
      const pos = front ? item.frontTextPosition : item.backTextPosition;
      const coverWidth = front ? frontW : backW;
      const x = front
        ? frontX + ((pos?.x ?? 50) / 100) * frontW
        : ((pos?.x ?? 50) / 100) * backW;
      const y = ((pos?.y ?? 50) / 100) * CANVAS_HEIGHT;
      const color = front
        ? item.frontTextColor || "#ffffff"
        : item.backTextColor || "#ffffff";
      const size = (front ? item.frontTextSize : item.backTextSize) || 24;
      const fontSize = (size / 666) * CANVAS_WIDTH;
      const bold = (front ? item.frontBold : item.backBold) !== false;
      const italic = (front ? item.frontItalic : item.backItalic)
        ? "italic"
        : "normal";

      const lines = wrapCoverText(value, coverWidth * 0.88, fontSize);
      const lineHeight = fontSize * 1.2;
      const startY = y - ((lines.length - 1) * lineHeight) / 2;

      return lines
        .map(
          (line, idx) =>
            `<text x="${x.toFixed(2)}" y="${(startY + idx * lineHeight).toFixed(2)}" text-anchor="middle" dominant-baseline="central" fill="${escapeXml(color)}" font-family="Arial, Helvetica, sans-serif" font-size="${fontSize.toFixed(2)}" font-weight="${bold ? 800 : 500}" font-style="${italic}">${escapeXml(line)}</text>`,
        )
        .join("");
    };

    const backPhotoSvg = renderPhotoElement(
      "back",
      backPhotoData,
      backSize,
      backSlot,
      backFit,
      item.backZoom ?? 1,
      item.backPhotoPosition ?? { x: 50, y: 50 },
    );
    const frontPhotoSvg = renderPhotoElement(
      "front",
      frontPhotoData,
      frontSize,
      frontSlot,
      frontFit,
      item.frontZoom ?? 1,
      item.frontPhotoPosition ?? { x: 50, y: 50 },
    );

    const brandingSvg = [
      labelData
        ? `<image x="${brandingBoxes.label.x}" y="${brandingBoxes.label.y}" width="${brandingBoxes.label.width}" height="${brandingBoxes.label.height}" preserveAspectRatio="xMidYMid meet" xlink:href="${labelData}"/>`
        : "",
      logoData
        ? `<image x="${brandingBoxes.logo.x}" y="${brandingBoxes.logo.y}" width="${brandingBoxes.logo.width}" height="${brandingBoxes.logo.height}" preserveAspectRatio="xMidYMid meet" xlink:href="${logoData}"/>`
        : "",
    ].join("");

    return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" viewBox="0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}">
<title>Dwarkadhish order ${escapeXml(order.id)}</title>
<defs>
<clipPath id="back-clip"><rect x="${backSlot.x.toFixed(2)}" y="${backSlot.y.toFixed(2)}" width="${backSlot.width.toFixed(2)}" height="${backSlot.height.toFixed(2)}"/></clipPath>
<clipPath id="front-clip"><rect x="${frontSlot.x.toFixed(2)}" y="${frontSlot.y.toFixed(2)}" width="${frontSlot.width.toFixed(2)}" height="${frontSlot.height.toFixed(2)}"/></clipPath>
</defs>
<g id="template-background">${baseLayer}</g>
<g id="customer-back-photo">${backPhotoSvg}</g>
<g id="customer-front-photo">${frontPhotoSvg}</g>
<g id="template-overlay">${overlayLayer}</g>
<g id="template-branding">${brandingSvg}</g>
<g id="customer-back-text">${makeText(item.backCoverText, "back")}</g>
<g id="customer-front-text">${makeText(item.coverText, "front")}</g>
</svg>`;
  }

  async function downloadSvg() {
    setBusy("svg");
    try {
      const svg = await buildSvg();
      triggerDownload(
        new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
        `Dwarkadhish-Order-${order.id.slice(0, 8)}-Editable.svg`,
      );
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "SVG export failed.",
      );
    } finally {
      setBusy(null);
    }
  }

  async function downloadPdf() {
    setBusy("pdf");
    try {
      const svg = await buildSvg();
      const svgUrl = URL.createObjectURL(
        new Blob([svg], { type: "image/svg+xml;charset=utf-8" }),
      );
      try {
        const img = new window.Image();
        await new Promise<void>((resolve, reject) => {
          img.onload = () => resolve();
          img.onerror = () =>
            reject(new Error("Could not render design for PDF export."));
          img.src = svgUrl;
        });

        const pdfWidth = CANVAS_WIDTH * 2;
        const pdfHeight = CANVAS_HEIGHT * 2;
        const canvas = document.createElement("canvas");
        canvas.width = pdfWidth;
        canvas.height = pdfHeight;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas is unavailable in this browser.");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, pdfWidth, pdfHeight);
        ctx.drawImage(img, 0, 0, pdfWidth, pdfHeight);

        const jpegBlob = await new Promise<Blob>((resolve, reject) => {
          canvas.toBlob(
            (blob) =>
              blob
                ? resolve(blob)
                : reject(new Error("Could not encode PDF image.")),
            "image/jpeg",
            0.95,
          );
        });
        const jpegBytes = new Uint8Array(await jpegBlob.arrayBuffer());
        const pdfBlob = buildPdfFromJpeg(jpegBytes, pdfWidth, pdfHeight);
        triggerDownload(
          pdfBlob,
          `Dwarkadhish-Order-${order.id.slice(0, 8)}-Print.pdf`,
        );
      } finally {
        URL.revokeObjectURL(svgUrl);
      }
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "PDF export failed.",
      );
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        onClick={() => void downloadSvg()}
        disabled={busy !== null}
        className="whitespace-nowrap rounded-lg border border-[#d71920] px-3 py-2 text-[10px] font-bold text-[#d71920] hover:bg-[#fff2f2] disabled:opacity-50"
      >
        {busy === "svg" ? "Preparing..." : "Download Editable SVG"}
      </button>
      <button
        type="button"
        onClick={() => void downloadPdf()}
        disabled={busy !== null}
        className="whitespace-nowrap rounded-lg bg-[#d71920] px-3 py-2 text-[10px] font-bold text-white hover:bg-[#b9151b] disabled:opacity-50"
      >
        {busy === "pdf" ? "Preparing..." : "Download Print PDF"}
      </button>
    </div>
  );
}
